ALTER TABLE public.enrolled_students
  ADD COLUMN IF NOT EXISTS pickup_person text DEFAULT '',
  ADD COLUMN IF NOT EXISTS pickup_other_name text DEFAULT '',
  ADD COLUMN IF NOT EXISTS pickup_other_phone text DEFAULT '',
  ADD COLUMN IF NOT EXISTS pickup_other_relationship text DEFAULT '';