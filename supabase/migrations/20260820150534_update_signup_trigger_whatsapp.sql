/*
# Update handle_new_user trigger for WhatsApp consent

## Purpose
Modifies the existing `handle_new_user()` trigger function to also insert a
row into `user_contact_info` when a new user signs up, capturing their WhatsApp
number and notification consent from the signup metadata.

## Changes
1. Updates `handle_new_user()` to insert into `user_contact_info` with the
   `whatsapp_number` and `whatsapp_consent` values from `raw_user_meta_data`.
2. The trigger itself does not change — only the function body.

## Important Notes
1. This is idempotent — ON CONFLICT DO NOTHING prevents duplicate rows.
2. The WhatsApp number is stored in user_contact_info (private), NOT in profiles
   (public). This keeps it from being exposed via the profiles SELECT policy.
3. If the user didn't provide a WhatsApp number, the column stays NULL and
   consent defaults to false.
*/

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
  )
  ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    college = EXCLUDED.college,
    course_branch = EXCLUDED.course_branch,
    year_semester = EXCLUDED.year_semester;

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
