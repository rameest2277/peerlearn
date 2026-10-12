/*
# Create avatars storage bucket

## Purpose
Allows users to upload a custom profile photo. Preset avatars are generated
from DiceBear (no upload needed), but users who want their real photo can
upload one.

## Storage
- Bucket name: "avatars" (public read)
- Upload path: {user_id}/avatar-{timestamp}.{ext}
- RLS: anyone can read; only authenticated users can upload/update/delete
  their own avatar (path prefix must match auth.uid()).

## Notes
- Preset avatars use DiceBear's HTTP API (no storage needed).
- Custom uploads are client-side compressed (same as book images).
- The profiles.avatar column already exists — this just enables storage.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Anyone can read avatars (public profiles)
DROP POLICY IF EXISTS "avatars_read_public" ON storage.objects;
CREATE POLICY "avatars_read_public" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'avatars');

-- Only authenticated users can upload into their own folder
DROP POLICY IF EXISTS "avatars_insert_own" ON storage.objects;
CREATE POLICY "avatars_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Only authenticated users can update their own avatar
DROP POLICY IF EXISTS "avatars_update_own" ON storage.objects;
CREATE POLICY "avatars_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Only authenticated users can delete their own avatar
DROP POLICY IF EXISTS "avatars_delete_own" ON storage.objects;
CREATE POLICY "avatars_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
