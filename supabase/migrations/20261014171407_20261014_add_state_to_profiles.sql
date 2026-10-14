/*
# Add state column to profiles and update signup trigger

## Purpose
Adds a `state` column to the `profiles` table so users can specify their
Indian state/region during signup. The signup trigger is updated to capture
this value from the auth metadata and store it in the profile.

## Changes
1. Adds `state` column (text, nullable) to `public.profiles`.
   Nullable so existing 11 profiles are not broken — they simply have NULL.
2. Updates `handle_new_user()` trigger function to insert `state` from
   `raw_user_meta_data->>'state'` into the profiles table.
3. The ON CONFLICT branch also updates `state` so re-running the trigger
   (e.g. on re-signup attempt) preserves the value.

## Security
- No RLS policy changes. The `state` column is covered by existing
  profile SELECT/UPDATE policies (authenticated users read all profiles,
  update only their own).
- No new tables, no new indexes needed (state is not a join key).

## Important Notes
1. The column is nullable — existing profiles keep NULL and the UI will
   show "State not set" for them.
2. New signups will always have the state captured from the form.
3. The trigger function is recreated with CREATE OR REPLACE — no need to
   drop and re-add the trigger itself.
*/
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS state text;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, college, course_branch, year_semester, bio, avatar, state)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'New Student'),
    NEW.raw_user_meta_data->>'college',
    NEW.raw_user_meta_data->>'course_branch',
    NEW.raw_user_meta_data->>'year_semester',
    NEW.raw_user_meta_data->>'bio',
    NEW.raw_user_meta_data->>'avatar',
    NEW.raw_user_meta_data->>'state'
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    college = EXCLUDED.college,
    course_branch = EXCLUDED.course_branch,
    year_semester = EXCLUDED.year_semester,
    state = EXCLUDED.state;

  INSERT INTO public.user_contact_info (user_id, whatsapp_number, whatsapp_consent)
  VALUES (
    NEW.id,
    NULLIF(NEW.raw_user_meta_data->>'whatsapp_number', ''),
    COALESCE((NEW.raw_user_meta_data->>'whatsapp_consent')::boolean, false)
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;
