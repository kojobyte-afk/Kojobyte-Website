-- KOJOBYTE Technologies — initial schema (ROADMAP.md section 11)
-- Tables, enums, indexes, updated_at triggers, role helpers, Row Level Security
-- and the public-media storage bucket.

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.admin_role as enum ('super_admin', 'content_admin', 'enquiry_admin');
create type public.product_status as enum ('Active', 'Under Development', 'Coming Soon', 'Discontinued');
create type public.media_kind as enum ('image', 'video');
create type public.enquiry_status as enum ('new', 'reviewed', 'responded', 'archived');

-- ---------------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------------
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles (one row per admin; id = auth user id)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text not null,
  role public.admin_role not null default 'content_admin',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (role) where is_active;

-- ---------------------------------------------------------------------------
-- media
-- ---------------------------------------------------------------------------
create table public.media (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text,
  external_url text,
  kind public.media_kind not null,
  mime_type text,
  size_bytes bigint,
  alt_text text,
  -- Videos: used for the play button's accessible label ("Play <title> video").
  title text,
  cover_image_id uuid references public.media (id) on delete set null,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint media_source_chk check (storage_path is not null or external_url is not null),
  constraint media_external_https_chk check (external_url is null or external_url ~ '^https://'),
  constraint media_image_alt_chk check (kind <> 'image' or length(trim(coalesce(alt_text, ''))) > 0),
  constraint media_video_title_chk check (kind <> 'video' or length(trim(coalesce(title, ''))) > 0),
  constraint media_image_type_chk check (
    kind <> 'image' or mime_type is null or mime_type in ('image/jpeg', 'image/png', 'image/webp')
  ),
  constraint media_video_type_chk check (kind <> 'video' or mime_type is null or mime_type = 'video/mp4'),
  constraint media_size_chk check (
    size_bytes is null
    or (kind = 'image' and size_bytes <= 5 * 1024 * 1024)
    or (kind = 'video' and size_bytes <= 50 * 1024 * 1024)
  )
);
create index media_kind_idx on public.media (kind);
create index media_cover_idx on public.media (cover_image_id);

-- ---------------------------------------------------------------------------
-- business_divisions
-- ---------------------------------------------------------------------------
create table public.business_divisions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  number text not null,
  description text not null,
  hero_line text not null default '',
  -- Paragraphs, in order.
  introduction text[] not null default '{}',
  -- [{ "title": "...", "description": "..." }]
  areas_of_focus jsonb not null default '[]'::jsonb check (jsonb_typeof(areas_of_focus) = 'array'),
  image_id uuid references public.media (id) on delete set null,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index business_divisions_published_idx on public.business_divisions (is_published, display_order);

-- ---------------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------------
create table public.products (
  id uuid primary key default gen_random_uuid(),
  division_id uuid not null references public.business_divisions (id) on delete restrict,
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description text not null,
  -- Paragraphs separated by a blank line.
  full_description text not null default '',
  logo_id uuid references public.media (id) on delete set null,
  screenshot_id uuid references public.media (id) on delete set null,
  video_id uuid references public.media (id) on delete set null,
  -- Empty = no external button.
  external_url text check (external_url is null or external_url ~ '^https://'),
  status public.product_status not null default 'Active',
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_division_idx on public.products (division_id);
create index products_status_idx on public.products (status);
create index products_published_idx on public.products (is_published, display_order);

create table public.product_features (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  title text not null,
  description text not null default '',
  is_planned boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index product_features_product_idx on public.product_features (product_id, display_order);

-- Screenshot gallery on product pages.
create table public.product_gallery (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  media_id uuid not null references public.media (id) on delete cascade,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, media_id)
);
create index product_gallery_product_idx on public.product_gallery (product_id, display_order);
create index product_gallery_media_idx on public.product_gallery (media_id);

-- ---------------------------------------------------------------------------
-- homepage_media (ROADMAP.md section 6 slots)
-- ---------------------------------------------------------------------------
create table public.homepage_media (
  id uuid primary key default gen_random_uuid(),
  slot text not null unique check (slot in (
    'hero_video', 'hero_photo_1', 'hero_photo_2', 'hero_photo_3', 'intro_photo', 'demo_video',
    'gallery_feature', 'gallery_1', 'gallery_2', 'gallery_3', 'gallery_video'
  )),
  media_id uuid references public.media (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index homepage_media_media_idx on public.homepage_media (media_id);

-- ---------------------------------------------------------------------------
-- enquiries
-- ---------------------------------------------------------------------------
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(full_name) between 2 and 120),
  email text not null check (length(email) between 3 and 200),
  phone text check (phone is null or length(phone) <= 30),
  category text not null check (category in (
    'General enquiry', 'Business partnership', 'Education', 'Mobility & Transportation',
    'Business Technology', 'Other'
  )),
  subject text not null check (length(subject) between 3 and 160),
  message text not null check (length(message) between 10 and 5000),
  status public.enquiry_status not null default 'new',
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_status_idx on public.enquiries (status, created_at desc);
create index enquiries_category_idx on public.enquiries (category);
create index enquiries_ip_hash_idx on public.enquiries (ip_hash, created_at desc);

-- ---------------------------------------------------------------------------
-- site_settings (key/value; is_public rows are readable by visitors)
-- ---------------------------------------------------------------------------
create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default 'null'::jsonb,
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- audit_log (append-only)
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null check (action in ('create', 'update', 'delete', 'publish', 'unpublish', 'role_change', 'login')),
  table_name text not null,
  record_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);
create index audit_log_record_idx on public.audit_log (table_name, record_id);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'media', 'business_divisions', 'products', 'product_features', 'product_gallery',
    'homepage_media', 'enquiries', 'site_settings', 'audit_log'
  ] loop
    execute format(
      'create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t
    );
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Role helpers (security definer so policies can read profiles without recursion)
-- ---------------------------------------------------------------------------
create function public.current_admin_role()
returns public.admin_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p where p.id = (select auth.uid()) and p.is_active;
$$;

create function public.has_admin_role(roles public.admin_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_admin_role() = any (roles), false);
$$;

create function public.is_content_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_admin_role(array['super_admin', 'content_admin']::public.admin_role[]);
$$;

create function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_admin_role(array['super_admin']::public.admin_role[]);
$$;

-- A media item is "in use" when published content or a homepage slot references it.
create function public.media_directly_in_use(media_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    exists (select 1 from public.homepage_media h where h.media_id = media_directly_in_use.media_id)
    or exists (
      select 1 from public.business_divisions d
      where d.is_published and d.image_id = media_directly_in_use.media_id
    )
    or exists (
      select 1
      from public.products p
      join public.business_divisions d on d.id = p.division_id
      where p.is_published and d.is_published
        and media_directly_in_use.media_id in (p.logo_id, p.screenshot_id, p.video_id)
    )
    or exists (
      select 1
      from public.product_gallery g
      join public.products p on p.id = g.product_id
      join public.business_divisions d on d.id = p.division_id
      where p.is_published and d.is_published and g.media_id = media_directly_in_use.media_id
    );
$$;

create function public.media_in_use(media_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    public.media_directly_in_use(media_in_use.media_id)
    -- Cover images of videos that are in use.
    or exists (
      select 1 from public.media v
      where v.cover_image_id = media_in_use.media_id and public.media_directly_in_use(v.id)
    );
$$;

revoke execute on function public.media_directly_in_use(uuid) from public;
revoke execute on function public.media_in_use(uuid) from public;
grant execute on function public.media_directly_in_use(uuid) to anon, authenticated;
grant execute on function public.media_in_use(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.media enable row level security;
alter table public.business_divisions enable row level security;
alter table public.products enable row level security;
alter table public.product_features enable row level security;
alter table public.product_gallery enable row level security;
alter table public.homepage_media enable row level security;
alter table public.enquiries enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_log enable row level security;

-- profiles: admins see their own row; Super Admin manages everyone (incl. role).
create policy "profiles: read own or super admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_super_admin()));
create policy "profiles: super admin insert" on public.profiles
  for insert to authenticated with check ((select public.is_super_admin()));
create policy "profiles: super admin update" on public.profiles
  for update to authenticated
  using ((select public.is_super_admin())) with check ((select public.is_super_admin()));
create policy "profiles: super admin delete" on public.profiles
  for delete to authenticated using ((select public.is_super_admin()));

-- business_divisions
create policy "divisions: public read published" on public.business_divisions
  for select to anon, authenticated
  using (is_published or (select public.is_content_admin()));
create policy "divisions: content admin insert" on public.business_divisions
  for insert to authenticated with check ((select public.is_content_admin()));
create policy "divisions: content admin update" on public.business_divisions
  for update to authenticated
  using ((select public.is_content_admin())) with check ((select public.is_content_admin()));
create policy "divisions: content admin delete" on public.business_divisions
  for delete to authenticated using ((select public.is_content_admin()));

-- products: visible when the product and its division are published.
create policy "products: public read published" on public.products
  for select to anon, authenticated
  using (
    (
      is_published
      and exists (select 1 from public.business_divisions d where d.id = division_id and d.is_published)
    )
    or (select public.is_content_admin())
  );
create policy "products: content admin insert" on public.products
  for insert to authenticated with check ((select public.is_content_admin()));
create policy "products: content admin update" on public.products
  for update to authenticated
  using ((select public.is_content_admin())) with check ((select public.is_content_admin()));
create policy "products: content admin delete" on public.products
  for delete to authenticated using ((select public.is_content_admin()));

-- product_features / product_gallery: follow the visibility of their product (RLS on products applies).
create policy "features: read with visible product" on public.product_features
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));
create policy "features: content admin insert" on public.product_features
  for insert to authenticated with check ((select public.is_content_admin()));
create policy "features: content admin update" on public.product_features
  for update to authenticated
  using ((select public.is_content_admin())) with check ((select public.is_content_admin()));
create policy "features: content admin delete" on public.product_features
  for delete to authenticated using ((select public.is_content_admin()));

create policy "gallery: read with visible product" on public.product_gallery
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));
create policy "gallery: content admin insert" on public.product_gallery
  for insert to authenticated with check ((select public.is_content_admin()));
create policy "gallery: content admin update" on public.product_gallery
  for update to authenticated
  using ((select public.is_content_admin())) with check ((select public.is_content_admin()));
create policy "gallery: content admin delete" on public.product_gallery
  for delete to authenticated using ((select public.is_content_admin()));

-- media: visitors read only media in use.
create policy "media: public read in use" on public.media
  for select to anon, authenticated
  using ((select public.is_content_admin()) or public.media_in_use(id));
create policy "media: content admin insert" on public.media
  for insert to authenticated with check ((select public.is_content_admin()));
create policy "media: content admin update" on public.media
  for update to authenticated
  using ((select public.is_content_admin())) with check ((select public.is_content_admin()));
create policy "media: content admin delete" on public.media
  for delete to authenticated using ((select public.is_content_admin()));

-- homepage_media: slots are public; content admins assign media.
create policy "homepage media: public read" on public.homepage_media
  for select to anon, authenticated using (true);
create policy "homepage media: content admin insert" on public.homepage_media
  for insert to authenticated with check ((select public.is_content_admin()));
create policy "homepage media: content admin update" on public.homepage_media
  for update to authenticated
  using ((select public.is_content_admin())) with check ((select public.is_content_admin()));
create policy "homepage media: content admin delete" on public.homepage_media
  for delete to authenticated using ((select public.is_content_admin()));

-- enquiries: written only by the contact server action (service role, after
-- validation, honeypot and rate limit). Enquiry Admins and Super Admins manage them.
create policy "enquiries: enquiry admin read" on public.enquiries
  for select to authenticated
  using ((select public.has_admin_role(array['super_admin', 'enquiry_admin']::public.admin_role[])));
create policy "enquiries: enquiry admin update" on public.enquiries
  for update to authenticated
  using ((select public.has_admin_role(array['super_admin', 'enquiry_admin']::public.admin_role[])))
  with check ((select public.has_admin_role(array['super_admin', 'enquiry_admin']::public.admin_role[])));
revoke all on table public.enquiries from anon;

-- site_settings: public keys readable by visitors.
create policy "settings: public read" on public.site_settings
  for select to anon, authenticated
  using (is_public or (select public.is_content_admin()));
create policy "settings: content admin insert" on public.site_settings
  for insert to authenticated with check ((select public.is_content_admin()));
create policy "settings: content admin update" on public.site_settings
  for update to authenticated
  using ((select public.is_content_admin())) with check ((select public.is_content_admin()));
create policy "settings: content admin delete" on public.site_settings
  for delete to authenticated using ((select public.is_content_admin()));

-- audit_log: any active admin may append their own entries; only Super Admin reads.
create policy "audit: super admin read" on public.audit_log
  for select to authenticated using ((select public.is_super_admin()));
create policy "audit: admins append own" on public.audit_log
  for insert to authenticated
  with check (actor_id = (select auth.uid()) and public.current_admin_role() is not null);
revoke all on table public.audit_log from anon;
revoke update, delete, truncate on table public.audit_log from authenticated;

-- Only Super Admin can change roles, even through a broad update.
create function public.guard_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not public.is_super_admin() then
    raise exception 'Only a Super Admin can change roles';
  end if;
  return new;
end;
$$;
create trigger guard_profile_role before update on public.profiles
  for each row execute function public.guard_profile_role();

-- ---------------------------------------------------------------------------
-- Storage: public-media bucket (images ≤ 5 MB enforced in app; bucket cap 50 MB for MP4)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'public-media', 'public-media', true, 52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4']
)
on conflict (id) do nothing;

create policy "public-media: content admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'public-media' and (select public.is_content_admin()));
create policy "public-media: content admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'public-media' and (select public.is_content_admin()))
  with check (bucket_id = 'public-media' and (select public.is_content_admin()));
create policy "public-media: content admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'public-media' and (select public.is_content_admin()));
