-- GG Accommodation Real Estate — Auth user provisioning + role claim hook
--
-- Goal: make the Supabase auth identity (auth.users.id) equal public."Users"."Id",
-- so that the JWT `sub` / auth.uid() matches the ownership columns used by the API
-- and by the RLS policies (LandlordId / AgentId / TenantId / UserId / Users.Id).
-- Also inject app_metadata.app_role into the access token from public."Users"."Role"
-- so the API (Program.cs) and the RLS policies can authorize by role.
--
-- Role mapping (GG.Accommodation.Domain.Enums.Role):
--   0 = Agent, 1 = Admin, 2 = Landlord, 3 = Tenant
-- public."Users"."Role" is the single source of truth for the role claim.
-- New self-signup users default to Tenant (3).
--
-- Apply: run in the Supabase SQL editor (or `supabase db push`), THEN in the
-- dashboard go to Authentication -> Hooks -> "Custom Access Token Hook" and select
-- public.custom_access_token_hook. Re-sign-in (or refresh the token) to receive the
-- app_role claim.

begin;

-- ---------------------------------------------------------------------------
-- 1) Provision a public."Users" row for every new auth user.
--    SECURITY DEFINER so the trigger can insert regardless of RLS on "Users".
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public."Users" ("Id", "Email", "FullName", "Role", "CreatedAt", "IsDeleted")
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    3,      -- Role.Tenant (default for self-signup)
    now(),
    false
  )
  on conflict ("Id") do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2) Backfill existing auth users that have no public."Users" row yet.
--    Preserve any existing raw_app_meta_data.app_role so nobody is demoted;
--    otherwise default to Tenant (3).
-- ---------------------------------------------------------------------------
insert into public."Users" ("Id", "Email", "FullName", "Role", "CreatedAt", "IsDeleted")
select
  u.id,
  coalesce(u.email, ''),
  coalesce(
    nullif(u.raw_user_meta_data ->> 'full_name', ''),
    nullif(u.raw_user_meta_data ->> 'name', ''),
    split_part(coalesce(u.email, ''), '@', 1)
  ),
  case u.raw_app_meta_data ->> 'app_role'
    when 'Agent'    then 0
    when 'Admin'    then 1
    when 'Landlord' then 2
    when 'Tenant'   then 3
    else 3
  end,
  now(),
  false
from auth.users u
left join public."Users" usr on usr."Id" = u.id
where usr."Id" is null
on conflict ("Id") do nothing;

-- ---------------------------------------------------------------------------
-- 3) Custom Access Token Hook: set app_metadata.app_role from public."Users"."Role".
--    SECURITY DEFINER so it can read "Users" even though RLS is enabled on it.
-- ---------------------------------------------------------------------------
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  claims jsonb;
  uid uuid;
  user_role int;
  role_name text;
begin
  uid := nullif(coalesce(event ->> 'user_id', event -> 'claims' ->> 'sub'), '')::uuid;

  select "Role" into user_role
  from public."Users"
  where "Id" = uid;

  claims := case when jsonb_typeof(event -> 'claims') = 'object'
                 then event -> 'claims'
                 else '{}'::jsonb
            end;

  role_name := case user_role
    when 0 then 'Agent'
    when 1 then 'Admin'
    when 2 then 'Landlord'
    when 3 then 'Tenant'
    else null
  end;

  if not (claims ? 'app_metadata') then
    claims := jsonb_set(claims, '{app_metadata}', '{}'::jsonb, true);
  end if;

  if role_name is not null then
    claims := jsonb_set(claims, '{app_metadata,app_role}', to_jsonb(role_name), true);
  end if;

  return jsonb_set(coalesce(event, '{}'::jsonb), '{claims}', claims, true);
end;
$$;

-- ---------------------------------------------------------------------------
-- 4) Privileges: allow the Supabase auth service to run the hook only.
-- ---------------------------------------------------------------------------
grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook(jsonb) from public, anon, authenticated;

commit;

-- ---------------------------------------------------------------------------
-- Verify
-- ---------------------------------------------------------------------------
-- Rows provisioned / backfilled:
--   select "Id", "Email", "Role" from public."Users" order by "CreatedAt";
--
-- After enabling the hook and signing in again, decode the access token payload
-- (e.g. at https://jwt.ms) and confirm it contains:
--   "app_metadata": { "app_role": "Tenant" }   -- or Agent/Admin/Landlord
--
-- To change a user's role, update public."Users"."Role" (0..3); the next token
-- issuance reflects it in app_metadata.app_role.