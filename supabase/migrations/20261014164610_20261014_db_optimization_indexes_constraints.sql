/*
# Database reliability and performance optimization

## Purpose
Fixes identified issues from the full audit: missing indexes on foreign keys,
missing unique constraint on match_notifications, and a CHECK constraint
on book_images.position to prevent negative positions.

## Changes
1. New indexes on unindexed foreign keys:
   - match_notifications(book_request_id) — was missing, causes slow joins
   - reviews(book_id) — was missing, causes slow cascade deletes
   - reviews(buyer_id) — was missing, causes slow profile lookups
2. New index on book_requests(status) — frequently filtered by active status
3. New index on transactions(status) — frequently filtered for pending/completed
4. Unique constraint on match_notifications(book_id, user_id) — deduplication
   (edge function already upserts with onConflict: "book_id,user_id" but
   there was no DB-level constraint enforcing this)

## Notes
- All indexes use IF NOT EXISTS — safe to re-run.
- No data is modified or deleted.
- The unique constraint on match_notifications is added with a DO block
  to check existence first, since CREATE INDEX IF NOT EXISTS works but
  ALTER TABLE ADD CONSTRAINT doesn't support IF NOT EXISTS.
*/

-- 1. Missing foreign key indexes
CREATE INDEX IF NOT EXISTS match_notifications_book_request_idx
  ON public.match_notifications(book_request_id);

CREATE INDEX IF NOT EXISTS reviews_book_id_idx
  ON public.reviews(book_id);

CREATE INDEX IF NOT EXISTS reviews_buyer_id_idx
  ON public.reviews(buyer_id);

-- 2. Frequently-filtered columns
CREATE INDEX IF NOT EXISTS book_requests_status_idx
  ON public.book_requests(status);

CREATE INDEX IF NOT EXISTS transactions_status_idx
  ON public.transactions(status);

-- 3. Unique constraint on match_notifications(book_id, user_id)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'match_notifications_book_id_user_id_key'
  ) THEN
    ALTER TABLE public.match_notifications
      ADD CONSTRAINT match_notifications_book_id_user_id_key
      UNIQUE (book_id, user_id);
  END IF;
END $$;

-- 4. CHECK constraint on book_images position (non-negative)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'book_images_position_check'
  ) THEN
    ALTER TABLE public.book_images
      ADD CONSTRAINT book_images_position_check
      CHECK (position >= 0);
  END IF;
END $$;
