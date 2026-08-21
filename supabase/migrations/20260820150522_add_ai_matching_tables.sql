/*
# AI Book Matching Agent — WhatsApp notifications

## Purpose
Adds the data layer for an AI agent that monitors new book listings and
notifies interested users via WhatsApp when a strong match is found.

## New Tables

1. `user_contact_info` — stores each user's WhatsApp number and notification
   consent. This is SEPARATE from the public `profiles` table so the WhatsApp
   number is never exposed in profile reads.
   - user_id (uuid PK, FK -> auth.users, same id as profiles)
   - whatsapp_number (text, nullable — only if user provided it)
   - whatsapp_consent (boolean, default false)
   - updated_at (timestamptz)

2. `book_requests` — students can request books they need. The AI agent matches
   new listings against these requests.
   - id (uuid PK)
   - user_id (uuid FK -> auth.users, DEFAULT auth.uid())
   - title (text, NOT NULL — the book they want)
   - author (text, nullable)
   - subject (text, nullable)
   - course_code (text, nullable)
   - isbn (text, nullable)
   - status (text: 'active' | 'fulfilled' | 'cancelled', default 'active')
   - created_at (timestamptz)

3. `match_notifications` — notification history. Prevents duplicate
   notifications for the same book/user pair and logs every WhatsApp message.
   - id (uuid PK)
   - book_id (uuid FK -> books)
   - user_id (uuid FK -> auth.users — the notified user)
   - book_request_id (uuid FK -> book_requests, nullable — which request matched)
   - match_score (numeric — AI match strength 0-100)
   - match_reason (text — human-readable explanation)
   - message_body (text — the WhatsApp message sent)
   - whatsapp_status (text: 'pending' | 'sent' | 'failed' | 'skipped', default 'pending')
   - created_at (timestamptz)
   - UNIQUE(book_id, user_id) — prevents duplicate notifications

## Security (RLS)

- user_contact_info: owner-only SELECT/UPDATE. No public access. The WhatsApp
  number is private and never exposed to other users.
- book_requests: owner-only full CRUD (users manage their own requests).
  SELECT is owner-only — other users cannot see who requested what.
- match_notifications: owner-only SELECT (users see their own notifications).
  INSERT is allowed for authenticated users (the edge function inserts using
  service role, but the client can also insert when triggering). UPDATE is
  owner-only (for marking as read, etc.).

## Important Notes
1. WhatsApp numbers are stored in a SEPARATE table from profiles, so they are
   never leaked via the public profiles SELECT policy.
2. The UNIQUE(book_id, user_id) constraint on match_notifications prevents
   duplicate notifications — the same user can't be notified twice for the
   same book.
3. No realtime listeners — the edge function is triggered on-demand when a
   book is listed.
4. book_requests.user_id defaults to auth.uid() so client inserts work
   without explicitly passing the user ID.
*/

-- ---------- user_contact_info ----------
CREATE TABLE IF NOT EXISTS public.user_contact_info (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  whatsapp_number text,
  whatsapp_consent boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_contact_info ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "contact_info_select_own" ON public.user_contact_info;
CREATE POLICY "contact_info_select_own" ON public.user_contact_info
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "contact_info_insert_own" ON public.user_contact_info;
CREATE POLICY "contact_info_insert_own" ON public.user_contact_info
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "contact_info_update_own" ON public.user_contact_info;
CREATE POLICY "contact_info_update_own" ON public.user_contact_info
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ---------- book_requests ----------
CREATE TABLE IF NOT EXISTS public.book_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  author text,
  subject text,
  course_code text,
  isbn text,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','fulfilled','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS book_requests_user_idx ON public.book_requests(user_id);
CREATE INDEX IF NOT EXISTS book_requests_status_idx ON public.book_requests(status);

ALTER TABLE public.book_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "book_requests_select_own" ON public.book_requests;
CREATE POLICY "book_requests_select_own" ON public.book_requests
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "book_requests_insert_own" ON public.book_requests;
CREATE POLICY "book_requests_insert_own" ON public.book_requests
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "book_requests_update_own" ON public.book_requests;
CREATE POLICY "book_requests_update_own" ON public.book_requests
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "book_requests_delete_own" ON public.book_requests;
CREATE POLICY "book_requests_delete_own" ON public.book_requests
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- ---------- match_notifications ----------
CREATE TABLE IF NOT EXISTS public.match_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_request_id uuid REFERENCES public.book_requests(id) ON DELETE SET NULL,
  match_score numeric NOT NULL DEFAULT 0,
  match_reason text,
  message_body text,
  whatsapp_status text NOT NULL DEFAULT 'pending' CHECK (whatsapp_status IN ('pending','sent','failed','skipped')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(book_id, user_id)
);

CREATE INDEX IF NOT EXISTS match_notifications_user_idx ON public.match_notifications(user_id);
CREATE INDEX IF NOT EXISTS match_notifications_book_idx ON public.match_notifications(book_id);

ALTER TABLE public.match_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notifications_select_own" ON public.match_notifications;
CREATE POLICY "notifications_select_own" ON public.match_notifications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_insert_own" ON public.match_notifications;
CREATE POLICY "notifications_insert_own" ON public.match_notifications
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_update_own" ON public.match_notifications;
CREATE POLICY "notifications_update_own" ON public.match_notifications
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
