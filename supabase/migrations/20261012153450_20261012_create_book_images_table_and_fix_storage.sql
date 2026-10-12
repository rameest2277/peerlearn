/*
# Create normalized book_images table + fix storage policies + migrate blob: URLs

## Purpose
The original schema stored image URLs directly in books.images as a text[]
array. Two user-listed books have `blob:` URLs (browser-session URLs) stored
in that array — these break for everyone except the original uploader. This
migration creates a proper normalized book_images table, adds RLS, tightens
storage policies, and replaces any blob: URLs in existing books with a
placeholder so the UI doesn't show broken images.

## New Table
- `book_images`
  - id (uuid, PK)
  - book_id (uuid, FK → books.id, ON DELETE CASCADE)
  - image_url (text, not null — public Supabase Storage URL)
  - storage_path (text, not null — path within the book-images bucket)
  - position (int, default 0 — ordering for cover image = lowest position)
  - created_at (timestamptz, default now())

## Indexes
- book_images_book_id_idx on book_id (for JOIN lookups)
- book_images_position_idx on (book_id, position) for ordering

## Security (RLS)
- book_images SELECT: anyone (anon + authenticated) can read — marketplace
  images are public.
- book_images INSERT: only authenticated users who own the parent book
  (checked via EXISTS subquery against books.current_owner_id).
- book_images UPDATE: only the book's current owner.
- book_images DELETE: only the book's current owner.

## Storage Policy Fixes
- Tightens book_images_insert_own to check the path starts with the user's
  auth.uid() — so users can only upload into their own folder.
- Same for update and delete — path prefix must match auth.uid().

## Data Migration
- Replace any `blob:` URLs in books.images with the Pexels placeholder so
  broken images don't appear. These books have no real uploaded image.

## Important Notes
1. The books.images text[] column is kept for backward compatibility —
   existing code still reads it. New code will also read book_images and
   merge both sources, preferring book_images when available.
2. Storage path format: {user_id}/{book_id}/{timestamp}-{filename}
3. Max 5 images per book (enforced in app logic, not DB constraint to keep
   it flexible).
*/

-- ---------- book_images table ----------
CREATE TABLE IF NOT EXISTS public.book_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  storage_path text NOT NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS book_images_book_id_idx ON public.book_images(book_id);
CREATE INDEX IF NOT EXISTS book_images_book_position_idx ON public.book_images(book_id, position);

ALTER TABLE public.book_images ENABLE ROW LEVEL SECURITY;

-- Anyone can read book images (public marketplace)
DROP POLICY IF EXISTS "book_images_select_public" ON public.book_images;
CREATE POLICY "book_images_select_public" ON public.book_images
  FOR SELECT TO anon, authenticated USING (true);

-- Only the book's current owner can insert image rows
DROP POLICY IF EXISTS "book_images_insert_own" ON public.book_images;
CREATE POLICY "book_images_insert_own" ON public.book_images
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.books
      WHERE books.id = book_images.book_id
      AND books.current_owner_id = auth.uid()
    )
  );

-- Only the book's current owner can update image rows
DROP POLICY IF EXISTS "book_images_update_own" ON public.book_images;
CREATE POLICY "book_images_update_own" ON public.book_images
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.books
      WHERE books.id = book_images.book_id
      AND books.current_owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.books
      WHERE books.id = book_images.book_id
      AND books.current_owner_id = auth.uid()
    )
  );

-- Only the book's current owner can delete image rows
DROP POLICY IF EXISTS "book_images_delete_own" ON public.book_images;
CREATE POLICY "book_images_delete_own" ON public.book_images
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.books
      WHERE books.id = book_images.book_id
      AND books.current_owner_id = auth.uid()
    )
  );

-- ---------- Fix storage policies: path must start with user's own folder ----------
-- Insert: path prefix must be {auth.uid()}/
DROP POLICY IF EXISTS "book_images_insert_own" ON storage.objects;
CREATE POLICY "book_images_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'book-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Update: must own the file
DROP POLICY IF EXISTS "book_images_update_own" ON storage.objects;
CREATE POLICY "book_images_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'book-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Delete: must own the file
DROP POLICY IF EXISTS "book_images_delete_own" ON storage.objects;
CREATE POLICY "book_images_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'book-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------- Data migration: replace blob: URLs with placeholder ----------
-- These are ephemeral browser URLs that break for everyone. Replace with
-- a real placeholder image so the UI shows something clean.
UPDATE public.books
SET images = ARRAY[
  'https://images.pexels.com/photos/256541/pexels-photo-256541.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'
]
WHERE images::text LIKE '%blob:%';
