
-- Create promotion_sessions table
CREATE TABLE public.promotion_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  academic_year text NOT NULL,
  term text NOT NULL DEFAULT '3rd Term',
  status text NOT NULL DEFAULT 'draft',
  min_academic_score numeric NOT NULL DEFAULT 50,
  min_attendance_percentage numeric NOT NULL DEFAULT 75,
  min_behavioral_score numeric NOT NULL DEFAULT 50,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(school_id, academic_year)
);

-- Create promotion_records table
CREATE TABLE public.promotion_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.promotion_sessions(id) ON DELETE CASCADE,
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.enrolled_students(id) ON DELETE CASCADE,
  student_name text NOT NULL,
  current_class text NOT NULL,
  promoted_to_class text,
  academic_score numeric NOT NULL DEFAULT 0,
  attendance_percentage numeric NOT NULL DEFAULT 0,
  behavioral_score numeric NOT NULL DEFAULT 0,
  promotion_status text NOT NULL DEFAULT 'not_promoted',
  promotion_method text NOT NULL DEFAULT 'manual',
  teacher_recommendation text,
  reason text,
  promoted_by uuid,
  promoted_by_name text,
  promoted_at timestamptz,
  reversed_by uuid,
  reversed_by_name text,
  reversed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(session_id, student_id)
);

-- Create class_promotion_map table
CREATE TABLE public.class_promotion_map (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  from_class text NOT NULL,
  to_class text NOT NULL,
  order_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(school_id, from_class)
);

-- Enable RLS
ALTER TABLE public.promotion_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promotion_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.class_promotion_map ENABLE ROW LEVEL SECURITY;

-- RLS for promotion_sessions
CREATE POLICY "Super admins can manage all promotion sessions" ON public.promotion_sessions FOR ALL USING (is_super_admin(auth.uid()));
CREATE POLICY "School admins can manage promotion sessions" ON public.promotion_sessions FOR ALL USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "School members can view promotion sessions" ON public.promotion_sessions FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));

-- RLS for promotion_records
CREATE POLICY "Super admins can manage all promotion records" ON public.promotion_records FOR ALL USING (is_super_admin(auth.uid()));
CREATE POLICY "School admins can manage promotion records" ON public.promotion_records FOR ALL USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "School members can view promotion records" ON public.promotion_records FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));

-- RLS for class_promotion_map
CREATE POLICY "Super admins can manage all class maps" ON public.class_promotion_map FOR ALL USING (is_super_admin(auth.uid()));
CREATE POLICY "School admins can manage class maps" ON public.class_promotion_map FOR ALL USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "School members can view class maps" ON public.class_promotion_map FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));

-- Updated_at triggers
CREATE TRIGGER update_promotion_sessions_updated_at BEFORE UPDATE ON public.promotion_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_promotion_records_updated_at BEFORE UPDATE ON public.promotion_records FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
