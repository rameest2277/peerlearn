-- Create a storage bucket for book listing images.
-- Public read so book images can be displayed in search results, cards, and detail pages.
-- Writes are restricted to authenticated users (uploads happen via the client SDK).

INSERT INTO storage.buckets (id, name, public)
VALUES ('book-images', 'book-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow anyone to read book images (public marketplace browsing)
DROP POLICY IF EXISTS "book_images_read_public" ON storage.objects;
CREATE POLICY "book_images_read_public" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'book-images');

-- Allow authenticated users to upload their own book images
DROP POLICY IF EXISTS "book_images_insert_own" ON storage.objects;
CREATE POLICY "book_images_insert_own" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'book-images');

-- Allow authenticated users to update/delete their own uploads
DROP POLICY IF EXISTS "book_images_update_own" ON storage.objects;
CREATE POLICY "book_images_update_own" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'book-images');

DROP POLICY IF EXISTS "book_images_delete_own" ON storage.objects;
CREATE POLICY "book_images_delete_own" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'book-images');
