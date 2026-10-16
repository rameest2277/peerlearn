/*
# Add label column to book_images for typed photos

## Purpose
Adds a `label` column to `book_images` so each image can be categorized
as 'front_cover', 'back_cover', or 'index'. This supports the new
mandatory 3-photo listing requirement.

## Changes
1. Adds `label` column (text, nullable) to `public.book_images`.
   Nullable so existing image rows are not broken — they have NULL.

## Security
- No RLS or policy changes. The column is covered by existing policies.

## Important Notes
1. Nullable — existing rows keep NULL and display normally.
2. New listings will always have labels: 'front_cover', 'back_cover', 'index'.
3. Position values: 0 = front, 1 = back, 2 = index.
*/
ALTER TABLE public.book_images ADD COLUMN IF NOT EXISTS label text;
