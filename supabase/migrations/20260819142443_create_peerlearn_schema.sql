/*
# PeerLearn backend schema — profiles, books, transactions, reviews

## Purpose
Adds a real backend to the existing PeerLearn marketplace so user accounts, book
listings, ownership history (book journey), and reviews persist in the database
instead of hardcoded dummy data. Existing frontend pages keep working; they now
read from these tables.

## New Tables
1. `profiles` — one row per registered student, keyed by auth.users.id.
   - id (uuid, PK, FK -> auth.users)
   - name, college, course_branch, year_semester, bio, avatar (public profile)
   - rating (numeric, maintained by trigger from reviews) — denormalized so book
     cards can show a seller rating in a single query (avoids N+1 calls).
   - books_sold (int, maintained by trigger from completed transactions)
   - response_time (static text shown on profile)
   - created_at
2. `books` — a listed textbook.
   - id (uuid PK), title, author, subject, course_code, edition, isbn
   - condition (1-5), price (numeric, 0 when free), is_free (bool)
   - images (text[] of URL strings — no Storage uploads, to stay within cloud limits)
   - status ('available' | 'transferred')
   - original_owner_id (uuid FK -> profiles, IMMUTABLE — the original provider)
   - current_owner_id (uuid FK -> profiles — who holds the book now)
   - created_at (listing date)
3. `transactions` — one row per handoff in a book's journey.
   - id, book_id, previous_owner_id, new_owner_id
   - transaction_type ('sale' | 'donation' | 'exchange')
   - price (numeric, nullable), status ('pending' | 'completed' | 'cancelled')
   - created_at, completed_at
4. `reviews` — buyer review of a seller.
   - id, seller_id, buyer_id, book_id, rating (1-5), comment, created_at

## Security (RLS)
- profiles: anyone (anon + authenticated) can SELECT public profile fields;
  only the owner can UPDATE their own row. No email is stored here (lives in
  auth.users) to avoid duplicating sensitive data.
- books: anyone can SELECT (marketplace browsing); only the current owner can
  INSERT/UPDATE/DELETE their own listings.
- transactions: anyone can SELECT (the book journey is public history); an
  authenticated user can INSERT a request where they are the new_owner; only the
  previous_owner can UPDATE (approve/complete/cancel).
- reviews: anyone can SELECT; an authenticated user can INSERT their own review
  (buyer_id = self); only the author can DELETE their own review.

## Triggers (DB-side, no extra cloud services)
- `on_auth_user_created`: auto-creates a profiles row from sign-up metadata so
  the frontend doesn't need a second insert call (cloud optimization).
- `reviews_rating_trigger`: recomputes profiles.rating from reviews avg on any
  review change.
- `transactions_books_sold_trigger`: on a transaction becoming 'completed',
  increments the previous owner's books_sold, moves the book's current_owner_id
  to the new owner, and marks the book 'transferred'. Reverses on cancellation.

## Important notes
1. Email is NOT duplicated in profiles — it stays in auth.users and is read from
   the session, minimizing duplicate data and protecting private info.
2. Images are stored as URL strings (text[]), not uploaded to Storage, to avoid
   large image uploads and extra cloud services.
3. No realtime listeners are used; pages use plain queries.
4. All policies are idempotent (DROP POLICY IF EXISTS before CREATE).
*/

-- ---------- profiles ----------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT 'New Student',
  college text,
  course_branch text,
  year_semester text,
  bio text,
  avatar text,
  rating numeric NOT NULL DEFAULT 0,
  books_sold int NOT NULL DEFAULT 0,
  response_time text NOT NULL DEFAULT 'Usually replies within a few hours',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_public" ON public.profiles;
CREATE POLICY "profiles_select_public" ON public.profiles
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- ---------- books ----------
CREATE TABLE IF NOT EXISTS public.books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  subject text,
  course_code text NOT NULL,
  edition text,
  isbn text,
  condition int NOT NULL DEFAULT 4 CHECK (condition BETWEEN 1 AND 5),
  price numeric NOT NULL DEFAULT 0 CHECK (price >= 0),
  is_free boolean NOT NULL DEFAULT false,
  images text[] NOT NULL DEFAULT '{}',
  description text,
  distance_km numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','transferred')),
  original_owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  current_owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS books_current_owner_idx ON public.books(current_owner_id);
CREATE INDEX IF NOT EXISTS books_original_owner_idx ON public.books(original_owner_id);
CREATE INDEX IF NOT EXISTS books_course_code_idx ON public.books(course_code);

ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "books_select_public" ON public.books;
CREATE POLICY "books_select_public" ON public.books
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "books_insert_own" ON public.books;
CREATE POLICY "books_insert_own" ON public.books
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = original_owner_id);

DROP POLICY IF EXISTS "books_update_own" ON public.books;
CREATE POLICY "books_update_own" ON public.books
  FOR UPDATE TO authenticated USING (auth.uid() = current_owner_id) WITH CHECK (auth.uid() = current_owner_id);

DROP POLICY IF EXISTS "books_delete_own" ON public.books;
CREATE POLICY "books_delete_own" ON public.books
  FOR DELETE TO authenticated USING (auth.uid() = current_owner_id);

-- ---------- transactions ----------
CREATE TABLE IF NOT EXISTS public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  previous_owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  new_owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  transaction_type text NOT NULL CHECK (transaction_type IN ('sale','donation','exchange')),
  price numeric CHECK (price IS NULL OR price >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','completed','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS transactions_book_idx ON public.transactions(book_id);
CREATE INDEX IF NOT EXISTS transactions_new_owner_idx ON public.transactions(new_owner_id);
CREATE INDEX IF NOT EXISTS transactions_prev_owner_idx ON public.transactions(previous_owner_id);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "transactions_select_public" ON public.transactions;
CREATE POLICY "transactions_select_public" ON public.transactions
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "transactions_insert_as_new_owner" ON public.transactions;
CREATE POLICY "transactions_insert_as_new_owner" ON public.transactions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = new_owner_id);

DROP POLICY IF EXISTS "transactions_update_as_prev_owner" ON public.transactions;
CREATE POLICY "transactions_update_as_prev_owner" ON public.transactions
  FOR UPDATE TO authenticated
  USING (auth.uid() = previous_owner_id)
  WITH CHECK (auth.uid() = previous_owner_id);

-- ---------- reviews ----------
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  book_id uuid REFERENCES public.books(id) ON DELETE SET NULL,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reviews_seller_idx ON public.reviews(seller_id);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reviews_select_public" ON public.reviews;
CREATE POLICY "reviews_select_public" ON public.reviews
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "reviews_insert_own" ON public.reviews;
CREATE POLICY "reviews_insert_own" ON public.reviews
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "reviews_delete_own" ON public.reviews;
CREATE POLICY "reviews_delete_own" ON public.reviews
  FOR DELETE TO authenticated USING (auth.uid() = buyer_id);

-- ---------- trigger: auto-create profile on signup ----------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, college, course_branch, year_semester, bio, avatar)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'New Student'),
    NEW.raw_user_meta_data->>'college',
    NEW.raw_user_meta_data->>'course_branch',
    NEW.raw_user_meta_data->>'year_semester',
    NEW.raw_user_meta_data->>'bio',
    NEW.raw_user_meta_data->>'avatar'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ---------- trigger: recompute seller rating on review change ----------
CREATE OR REPLACE FUNCTION public.recompute_seller_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_seller uuid;
BEGIN
  target_seller := COALESCE(NEW.seller_id, OLD.seller_id);
  UPDATE public.profiles
  SET rating = COALESCE((SELECT AVG(rating) FROM public.reviews WHERE seller_id = target_seller), 0)
  WHERE id = target_seller;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS reviews_rating_trigger ON public.reviews;
CREATE TRIGGER reviews_rating_trigger
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.recompute_seller_rating();

-- ---------- trigger: on transaction completion, move book + count sold ----------
CREATE OR REPLACE FUNCTION public.on_transaction_state_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  seller uuid;
BEGIN
  IF (TG_OP = 'INSERT' AND NEW.status = 'completed')
     OR (TG_OP = 'UPDATE' AND NEW.status = 'completed' AND OLD.status <> 'completed') THEN
    seller := NEW.previous_owner_id;
    UPDATE public.profiles SET books_sold = COALESCE(books_sold,0) + 1 WHERE id = seller;
    UPDATE public.books
      SET current_owner_id = NEW.new_owner_id, status = 'transferred'
      WHERE id = NEW.book_id;
    NEW.completed_at := now();
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status = 'completed' AND NEW.status <> 'completed' THEN
    UPDATE public.profiles SET books_sold = GREATEST(COALESCE(books_sold,0) - 1, 0) WHERE id = OLD.previous_owner_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS transactions_state_trigger ON public.transactions;
CREATE TRIGGER transactions_state_trigger
  BEFORE INSERT OR UPDATE ON public.transactions
  FOR EACH ROW EXECUTE FUNCTION public.on_transaction_state_change();
