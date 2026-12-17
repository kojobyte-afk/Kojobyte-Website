-- Explicit table privileges for the API roles.
--
-- Newer hosted Supabase projects no longer grant every privilege on new tables in
-- `public` to anon / authenticated / service_role, so production refused reads
-- ("permission denied for table site_settings") while local databases, which still
-- have those default grants, worked. Grant exactly what the app and the RLS
-- policies need, and remove the broad defaults so local matches production.
-- RLS still decides which rows each role sees.

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'media', 'business_divisions', 'products', 'product_features',
    'product_gallery', 'homepage_media', 'enquiries', 'site_settings', 'audit_log'
  ] loop
    execute format('revoke all on table public.%I from anon, authenticated, service_role', t);
  end loop;
end $$;

-- Public website (anon): read only; RLS limits it to published content.
grant select on table
  public.business_divisions,
  public.products,
  public.product_features,
  public.product_gallery,
  public.homepage_media,
  public.media,
  public.site_settings
to anon;

-- Signed-in admins (authenticated): RLS policies check the admin role per action.
grant select, insert, update, delete on table
  public.business_divisions,
  public.products,
  public.product_features,
  public.product_gallery,
  public.homepage_media,
  public.media,
  public.site_settings,
  public.profiles
to authenticated;
grant select, update on table public.enquiries to authenticated;
grant select, insert on table public.audit_log to authenticated;

-- Server-only service role (contact form, admin user management, scripts).
grant select, insert, update, delete on table
  public.profiles,
  public.media,
  public.business_divisions,
  public.products,
  public.product_features,
  public.product_gallery,
  public.homepage_media,
  public.enquiries,
  public.site_settings,
  public.audit_log
to service_role;
