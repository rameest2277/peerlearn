-- Add preferred_condition, max_price, whatsapp_number to book_requests
-- and a notified_at timestamp for tracking when WhatsApp was sent.

ALTER TABLE public.book_requests
  ADD COLUMN IF NOT EXISTS preferred_condition text DEFAULT 'Any'
    CHECK (preferred_condition IN ('Any', 'Like New', 'Good', 'Fair', 'Poor'));

ALTER TABLE public.book_requests
  ADD COLUMN IF NOT EXISTS max_price numeric CHECK (max_price IS NULL OR max_price >= 0);

ALTER TABLE public.book_requests
  ADD COLUMN IF NOT EXISTS whatsapp_number text;

ALTER TABLE public.book_requests
  ADD COLUMN IF NOT EXISTS notified_at timestamptz;

-- Add a 'notified' status to the existing CHECK constraint
ALTER TABLE public.book_requests DROP CONSTRAINT IF EXISTS book_requests_status_check;
ALTER TABLE public.book_requests
  ADD CONSTRAINT book_requests_status_check
  CHECK (status IN ('active', 'fulfilled', 'cancelled', 'notified'));
