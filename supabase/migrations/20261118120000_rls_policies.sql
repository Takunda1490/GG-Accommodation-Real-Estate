-- GG Accommodation Real Estate — Supabase RLS policies
-- Defense-in-depth model: the .NET API connects to Postgres with a privileged/owner
-- role (bypasses RLS) and remains the source of truth. These policies scope any
-- direct client (anon / authenticated) access via the anon key so that access is
-- safe if/when the web client queries tables directly.
--
-- Role source: the Supabase JWT carries the app role as app_metadata.app_role
-- (PascalCase: 'Agent' | 'Admin' | 'Landlord' | 'Tenant'). The API maps the same
-- claim (see GG.Accommodation.API/Program.cs).
--
-- Notes:
--   * RLS is intentionally NOT "FORCED", so the table owner / API connection still
--     bypasses policies. Do not use FORCE ROW LEVEL SECURITY unless the API role is
--     separately granted access.
--   * Identifiers are quoted PascalCase to match the EF Core (Npgsql) schema.
--   * Safe to re-run: all policies are dropped before being (re)created.
--
-- Apply: run in the Supabase SQL editor, or `supabase db push` with the CLI.

begin;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.current_app_role()
returns text
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'app_role', '')
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'app_role', '') = 'Admin'
$$;

-- ---------------------------------------------------------------------------
-- Enable RLS (idempotent)
-- ---------------------------------------------------------------------------
alter table public."Users"          enable row level security;
alter table public."Properties"     enable row level security;
alter table public."PropertyImages" enable row level security;
alter table public."Leases"         enable row level security;
alter table public."Notifications"  enable row level security;

-- ---------------------------------------------------------------------------
-- Users: own profile (select + limited update); admin read/update.
-- anon: no access (no policy, privileges revoked below).
-- Role / Id / IsDeleted are protected by column-level privileges (no escalation).
-- ---------------------------------------------------------------------------
revoke all on public."Users" from anon, authenticated;
grant select on public."Users" to authenticated;
grant update ("FullName", "Phone", "AvatarUrl") on public."Users" to authenticated;

drop policy if exists "users_select_own"  on public."Users";
drop policy if exists "users_select_admin" on public."Users";
drop policy if exists "users_update_own"  on public."Users";
drop policy if exists "users_update_admin" on public."Users";

create policy "users_select_own"
  on public."Users" for select to authenticated
  using ("Id" = auth.uid());

create policy "users_select_admin"
  on public."Users" for select to authenticated
  using (public.is_admin());

create policy "users_update_own"
  on public."Users" for update to authenticated
  using ("Id" = auth.uid())
  with check ("Id" = auth.uid());

create policy "users_update_admin"
  on public."Users" for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Properties: public read of available listings; owner/agent/admin manage.
-- Status: 0 = Available, 1 = Sold, 2 = Rented, 3 = Pending.
-- ---------------------------------------------------------------------------
grant select on public."Properties" to anon;
grant select, insert, update, delete on public."Properties" to authenticated;

drop policy if exists "properties_select_public"        on public."Properties";
drop policy if exists "properties_select_owner_agent"   on public."Properties";
drop policy if exists "properties_insert_owner"         on public."Properties";
drop policy if exists "properties_update_owner_agent"   on public."Properties";
drop policy if exists "properties_delete_owner"         on public."Properties";

create policy "properties_select_public"
  on public."Properties" for select to anon, authenticated
  using ("Status" = 0 and not "IsDeleted");

create policy "properties_select_owner_agent"
  on public."Properties" for select to authenticated
  using ("LandlordId" = auth.uid() or "AgentId" = auth.uid() or public.is_admin());

create policy "properties_insert_owner"
  on public."Properties" for insert to authenticated
  with check ("LandlordId" = auth.uid() or public.is_admin());

create policy "properties_update_owner_agent"
  on public."Properties" for update to authenticated
  using ("LandlordId" = auth.uid() or "AgentId" = auth.uid() or public.is_admin())
  with check ("LandlordId" = auth.uid() or "AgentId" = auth.uid() or public.is_admin());

create policy "properties_delete_owner"
  on public."Properties" for delete to authenticated
  using ("LandlordId" = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- PropertyImages: public read of images of available properties;
-- owner/agent/admin manage images of their properties.
-- (The sub-select on Properties is itself gated by the caller's Properties RLS,
--  which keeps anon limited to available listings.)
-- ---------------------------------------------------------------------------
grant select on public."PropertyImages" to anon;
grant select, insert, update, delete on public."PropertyImages" to authenticated;

drop policy if exists "property_images_select_public"  on public."PropertyImages";
drop policy if exists "property_images_insert_owner"   on public."PropertyImages";
drop policy if exists "property_images_update_owner"   on public."PropertyImages";
drop policy if exists "property_images_delete_owner"   on public."PropertyImages";

create policy "property_images_select_public"
  on public."PropertyImages" for select to anon, authenticated
  using (exists (
    select 1 from public."Properties" p
    where p."Id" = "PropertyImages"."PropertyId"
      and p."Status" = 0
      and not p."IsDeleted"
  ));

create policy "property_images_insert_owner"
  on public."PropertyImages" for insert to authenticated
  with check (exists (
    select 1 from public."Properties" p
    where p."Id" = "PropertyImages"."PropertyId"
      and (p."LandlordId" = auth.uid() or p."AgentId" = auth.uid() or public.is_admin())
  ));

create policy "property_images_update_owner"
  on public."PropertyImages" for update to authenticated
  using (exists (
    select 1 from public."Properties" p
    where p."Id" = "PropertyImages"."PropertyId"
      and (p."LandlordId" = auth.uid() or p."AgentId" = auth.uid() or public.is_admin())
  ))
  with check (exists (
    select 1 from public."Properties" p
    where p."Id" = "PropertyImages"."PropertyId"
      and (p."LandlordId" = auth.uid() or p."AgentId" = auth.uid() or public.is_admin())
  ));

create policy "property_images_delete_owner"
  on public."PropertyImages" for delete to authenticated
  using (exists (
    select 1 from public."Properties" p
    where p."Id" = "PropertyImages"."PropertyId"
      and (p."LandlordId" = auth.uid() or p."AgentId" = auth.uid() or public.is_admin())
  ));

-- ---------------------------------------------------------------------------
-- Leases: participants (tenant / landlord / agent) + admin; no anon access.
-- Insert/update/delete limited to landlord/admin.
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on public."Leases" to authenticated;

drop policy if exists "leases_select_participant" on public."Leases";
drop policy if exists "leases_insert_landlord"    on public."Leases";
drop policy if exists "leases_update_landlord"    on public."Leases";
drop policy if exists "leases_delete_landlord"    on public."Leases";

create policy "leases_select_participant"
  on public."Leases" for select to authenticated
  using ("TenantId" = auth.uid() or "LandlordId" = auth.uid()
         or "AgentId" = auth.uid() or public.is_admin());

create policy "leases_insert_landlord"
  on public."Leases" for insert to authenticated
  with check ("LandlordId" = auth.uid() or public.is_admin());

create policy "leases_update_landlord"
  on public."Leases" for update to authenticated
  using ("LandlordId" = auth.uid() or public.is_admin())
  with check ("LandlordId" = auth.uid() or public.is_admin());

create policy "leases_delete_landlord"
  on public."Leases" for delete to authenticated
  using ("LandlordId" = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------------
-- Notifications: own rows only; no anon access.
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on public."Notifications" to authenticated;

drop policy if exists "notifications_select_own" on public."Notifications";
drop policy if exists "notifications_insert_own" on public."Notifications";
drop policy if exists "notifications_update_own" on public."Notifications";
drop policy if exists "notifications_delete_own" on public."Notifications";

create policy "notifications_select_own"
  on public."Notifications" for select to authenticated
  using ("UserId" = auth.uid() or public.is_admin());

create policy "notifications_insert_own"
  on public."Notifications" for insert to authenticated
  with check ("UserId" = auth.uid() or public.is_admin());

create policy "notifications_update_own"
  on public."Notifications" for update to authenticated
  using ("UserId" = auth.uid() or public.is_admin())
  with check ("UserId" = auth.uid() or public.is_admin());

create policy "notifications_delete_own"
  on public."Notifications" for delete to authenticated
  using ("UserId" = auth.uid() or public.is_admin());

commit;

-- ---------------------------------------------------------------------------
-- Rollback (manual): uncomment to remove the policies and helper functions.
-- ---------------------------------------------------------------------------
-- drop policy if exists "users_select_own"        on public."Users";
-- drop policy if exists "users_select_admin"       on public."Users";
-- drop policy if exists "users_update_own"         on public."Users";
-- drop policy if exists "users_update_admin"       on public."Users";
-- drop policy if exists "properties_select_public"      on public."Properties";
-- drop policy if exists "properties_select_owner_agent" on public."Properties";
-- drop policy if exists "properties_insert_owner"       on public."Properties";
-- drop policy if exists "properties_update_owner_agent" on public."Properties";
-- drop policy if exists "properties_delete_owner"       on public."Properties";
-- drop policy if exists "property_images_select_public" on public."PropertyImages";
-- drop policy if exists "property_images_insert_owner"  on public."PropertyImages";
-- drop policy if exists "property_images_update_owner"  on public."PropertyImages";
-- drop policy if exists "property_images_delete_owner"  on public."PropertyImages";
-- drop policy if exists "leases_select_participant"     on public."Leases";
-- drop policy if exists "leases_insert_landlord"        on public."Leases";
-- drop policy if exists "leases_update_landlord"        on public."Leases";
-- drop policy if exists "leases_delete_landlord"        on public."Leases";
-- drop policy if exists "notifications_select_own"      on public."Notifications";
-- drop policy if exists "notifications_insert_own"      on public."Notifications";
-- drop policy if exists "notifications_update_own"      on public."Notifications";
-- drop policy if exists "notifications_delete_own"      on public."Notifications";
-- drop function if exists public.current_app_role();
-- drop function if exists public.is_admin();