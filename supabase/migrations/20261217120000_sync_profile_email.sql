-- Keep profiles.email in step with the sign-in email.
-- Admins can change their own email from /admin/account; Supabase Auth applies the
-- change to auth.users once it is confirmed, and this trigger copies it to the
-- admin's profile (profiles is otherwise only writable by a Super Admin).

create function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
     set email = new.email
   where id = new.id
     and email is distinct from new.email;
  return new;
end;
$$;

revoke execute on function public.sync_profile_email() from public, anon, authenticated;

create trigger sync_profile_email
  after update of email on auth.users
  for each row
  when (new.email is distinct from old.email and new.email is not null)
  execute function public.sync_profile_email();
