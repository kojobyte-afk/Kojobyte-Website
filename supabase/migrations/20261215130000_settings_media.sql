-- Phase 7: logo and favicon settings reference media; such media counts as "in use"
-- so visitors can read it. Also seeds the new settings keys.

create or replace function public.media_directly_in_use(media_id uuid)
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
    )
    or exists (
      select 1 from public.site_settings s
      where s.is_public
        and s.key in ('logo', 'favicon')
        and jsonb_typeof(s.value) = 'object'
        and s.value ->> 'media_id' = media_directly_in_use.media_id::text
    );
$$;

insert into public.site_settings (key, value, is_public)
values
  ('logo', '{"media_id": null}'::jsonb, true),
  ('favicon', '{"media_id": null}'::jsonb, true)
on conflict (key) do nothing;

-- Make sure the legal-text keys exist on projects seeded before Phase 7.
insert into public.site_settings (key, value, is_public)
values ('privacy_policy', 'null'::jsonb, true), ('terms', 'null'::jsonb, true)
on conflict (key) do nothing;
