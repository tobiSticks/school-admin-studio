
-- Create enrolled_students table
CREATE TABLE public.enrolled_students (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id uuid REFERENCES public.schools(id) NOT NULL,
  enrolled_by uuid NOT NULL,
  manual_admission_number text NOT NULL DEFAULT '',
  auto_admission_number text NOT NULL DEFAULT '',
  surname text NOT NULL,
  first_name text NOT NULL,
  middle_name text NOT NULL DEFAULT '',
  sex text NOT NULL DEFAULT '',
  age integer NOT NULL DEFAULT 0,
  dob text NOT NULL DEFAULT '',
  place_of_birth text NOT NULL DEFAULT '',
  language text NOT NULL DEFAULT '',
  state_of_origin text NOT NULL DEFAULT '',
  lga text NOT NULL DEFAULT '',
  nationality text NOT NULL DEFAULT '',
  religion text NOT NULL DEFAULT '',
  previous_schools text NOT NULL DEFAULT '',
  class_completed text NOT NULL DEFAULT '',
  class_sought text NOT NULL DEFAULT '',
  father_name text NOT NULL DEFAULT '',
  father_occupation text NOT NULL DEFAULT '',
  father_state text NOT NULL DEFAULT '',
  father_nationality text NOT NULL DEFAULT '',
  father_phone text NOT NULL DEFAULT '',
  father_email text NOT NULL DEFAULT '',
  father_workplace text NOT NULL DEFAULT '',
  father_residence text NOT NULL DEFAULT '',
  mother_name text NOT NULL DEFAULT '',
  mother_occupation text NOT NULL DEFAULT '',
  mother_state text NOT NULL DEFAULT '',
  mother_nationality text NOT NULL DEFAULT '',
  mother_phone text NOT NULL DEFAULT '',
  mother_email text NOT NULL DEFAULT '',
  mother_workplace text NOT NULL DEFAULT '',
  has_disability text NOT NULL DEFAULT 'No',
  has_learning_disability text NOT NULL DEFAULT 'No',
  picture text,
  enrollment_date text NOT NULL DEFAULT '',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.enrolled_students ENABLE ROW LEVEL SECURITY;

-- School members can view enrolled students
CREATE POLICY "School members can view enrolled students"
  ON public.enrolled_students FOR SELECT
  USING (user_belongs_to_school(auth.uid(), school_id));

-- School admins can insert enrolled students
CREATE POLICY "School admins can insert enrolled students"
  ON public.enrolled_students FOR INSERT
  WITH CHECK (user_belongs_to_school(auth.uid(), school_id));

-- School admins can update enrolled students
CREATE POLICY "School admins can update enrolled students"
  ON public.enrolled_students FOR UPDATE
  USING (is_school_admin(auth.uid(), school_id));

-- School admins can delete enrolled students
CREATE POLICY "School admins can delete enrolled students"
  ON public.enrolled_students FOR DELETE
  USING (is_school_admin(auth.uid(), school_id));

-- Super admins can manage all
CREATE POLICY "Super admins can manage all enrolled students"
  ON public.enrolled_students FOR ALL
  USING (is_super_admin(auth.uid()));

-- Updated_at trigger
CREATE TRIGGER update_enrolled_students_updated_at
  BEFORE UPDATE ON public.enrolled_students
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
