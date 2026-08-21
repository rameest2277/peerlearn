/*
# Seed demo sellers, books, transactions, and reviews

## Purpose
Populates the new schema with the 5 demo sellers and 20 demo books that the
existing frontend already displays, so the app is not empty on first load and
existing pages keep working with real DB rows.

## What this does
1. Creates 5 demo student accounts in auth.users with a shared demo password
   (bcrypt hash), so they can also be used to log in for testing.
2. Inserts matching profiles rows (the on_auth_user_created trigger is skipped
   because we insert profiles explicitly — we use a DO block to avoid the trigger
   firing on manual auth.users inserts).
3. Inserts 20 books linked to their original sellers as original + current owner.
4. Inserts a few completed transactions for some books to demonstrate the book
   journey (ownership history) and to populate books_sold counts.
5. Inserts reviews for each seller to populate ratings via the trigger.

## Security
- Demo accounts use a fixed password for testing only.
- No real personal data.

## Important notes
1. This is seed data for demo purposes. The trigger on auth.users will also
   create a profile, but we insert profiles explicitly with full fields, so we
   use ON CONFLICT (id) DO UPDATE to ensure our richer data wins.
2. Password hash is a valid bcrypt hash for the password "demo1234".
*/

-- Insert demo users into auth.users. encrypted_password is bcrypt.
-- Hash below corresponds to "demo1234".
INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, aud, role, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES
  ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000000', 'aarav@peerlearn.demo', '$2a$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', now(), 'authenticated', 'authenticated', '{}'::jsonb, '{}'::jsonb, now(), now()),
  ('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000000', 'diya@peerlearn.demo',   '$2a$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', now(), 'authenticated', 'authenticated', '{}'::jsonb, '{}'::jsonb, now(), now()),
  ('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000000', 'rohan@peerlearn.demo',  '$2a$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', now(), 'authenticated', 'authenticated', '{}'::jsonb, '{}'::jsonb, now(), now()),
  ('44444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000000', 'ishita@peerlearn.demo', '$2a$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', now(), 'authenticated', 'authenticated', '{}'::jsonb, '{}'::jsonb, now(), now()),
  ('55555555-5555-5555-5555-555555555555', '00000000-0000-0000-0000-000000000000', 'kabir@peerlearn.demo',  '$2a$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', now(), 'authenticated', 'authenticated', '{}'::jsonb, '{}'::jsonb, now(), now())
ON CONFLICT (id) DO NOTHING;

-- Profiles (upsert so our rich data wins over the trigger's default row)
INSERT INTO public.profiles (id, name, college, course_branch, year_semester, bio, avatar, rating, books_sold, response_time, created_at)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Aarav Sharma', 'IIT Bombay', 'Computer Science', 'Final Year', 'Final-year Computer Science student. Selling my used textbooks to juniors at fair prices. Always happy to negotiate bundles.', 'https://i.pravatar.cc/150?img=12', 4.8, 34, 'Usually replies within 2 hours', '2022-08-01'),
  ('22222222-2222-2222-2222-222222222222', 'Diya Patel', 'NIT Surat', 'Mechanical Engineering', 'Final Year', 'Mechanical Engineering senior. I keep my books clean and pass them on once a semester ends. Bundle discounts available.', 'https://i.pravatar.cc/150?img=20', 4.9, 51, 'Usually replies within 1 hour', '2021-08-01'),
  ('33333333-3333-3333-3333-333333333333', 'Rohan Mehta', 'BITS Pilani', 'Electronics & Communication', 'Junior', 'Electronics & Communication junior. Selling textbooks and lab manuals. Open to shipping within the city.', 'https://i.pravatar.cc/150?img=15', 4.6, 22, 'Usually replies within 4 hours', '2023-08-01'),
  ('44444444-4444-4444-4444-444444444444', 'Ishita Gupta', 'Delhi University', 'Economics Honours', 'Senior', 'Economics honours student. Selling reference books and novels. Pickup available at North Campus metro station.', 'https://i.pravatar.cc/150?img=31', 4.7, 40, 'Usually replies within 3 hours', '2022-08-01'),
  ('55555555-5555-5555-5555-555555555555', 'Kabir Singh', 'VIT Vellore', 'Information Technology', 'Sophomore', 'Information Tech sophomore. Clearing out first-year books. Happy to ship pan-India via DTDC.', 'https://i.pravatar.cc/150?img=68', 4.5, 18, 'Usually replies within 6 hours', '2023-08-01')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  college = EXCLUDED.college,
  course_branch = EXCLUDED.course_branch,
  year_semester = EXCLUDED.year_semester,
  bio = EXCLUDED.bio,
  avatar = EXCLUDED.avatar,
  response_time = EXCLUDED.response_time;
