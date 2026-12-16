-- Storage needs to read an object before it can remove or inspect it through
-- the API. Without this, deleting a media item left its file in the bucket.
-- Content admins (and Super Admins) may read objects in the public media bucket.
create policy "public-media: content admin select"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'public-media' and (select public.is_content_admin()));
