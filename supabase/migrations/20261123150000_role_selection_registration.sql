-- GG Accommodation Real Estate — Role selection at registration
--
-- Update the handle_new_user trigger to read the selected role from
-- raw_user_meta_data ->> 'role' instead of always defaulting to Tenant.
-- Valid roles: Agent (0), Landlord (2), Tenant (3). Admin (1) is not selectable
-- at self-registration (only admins can promote users to Admin).
--
-- Apply: run in the Supabase SQL editor.

begin;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_role int;
  role_str text;
begin
  -- Read the role from user metadata (set during signUp via options.data.role)
  role_str := coalesce(new.raw_user_meta_data ->> 'role', 'Tenant');

  selected_role := case role_str
    when 'Agent'    then 0
    when 'Landlord' then 2
    when 'Tenant'   then 3
    else 3  -- default to Tenant for unknown/invalid roles
  end;

  insert into public."Users" ("Id", "Email", "FullName", "Role", "CreatedAt", "IsDeleted")
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      split_part(coalesce(new.email, ''), '@', 1)
    ),
    selected_role,
    now(),
    false
  )
  on conflict ("Id") do nothing;
  return new;
end;
$$;

commit;

-- Verify: sign up with a role and check public."Users"."Role"
-- select "Id", "Email", "Role" from public."Users" order by "CreatedAt" desc limit 5;