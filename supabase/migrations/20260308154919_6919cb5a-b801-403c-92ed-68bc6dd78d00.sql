
-- Assignments table
CREATE TABLE public.assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  subject TEXT NOT NULL DEFAULT '',
  class_level TEXT NOT NULL DEFAULT '',
  class_arm TEXT DEFAULT '',
  teacher_id UUID NOT NULL,
  teacher_name TEXT NOT NULL DEFAULT '',
  due_date DATE NOT NULL DEFAULT CURRENT_DATE,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  total_marks INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL DEFAULT 'homework',
  term TEXT NOT NULL DEFAULT '1st Term',
  academic_session TEXT NOT NULL DEFAULT '',
  allow_late_submission BOOLEAN NOT NULL DEFAULT true,
  late_penalty_percent DECIMAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  attachment_urls JSONB DEFAULT '[]'::jsonb,
  instructions TEXT DEFAULT '',
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Assignment questions table
CREATE TABLE public.assignment_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL DEFAULT 1,
  question_type TEXT NOT NULL DEFAULT 'objective',
  question_text TEXT NOT NULL,
  option_a TEXT,
  option_b TEXT,
  option_c TEXT,
  option_d TEXT,
  option_e TEXT,
  correct_answer TEXT,
  marks INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Assignment submissions table
CREATE TABLE public.assignment_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  student_id UUID NOT NULL,
  student_name TEXT NOT NULL DEFAULT '',
  student_class TEXT NOT NULL DEFAULT '',
  answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  submitted_at TIMESTAMPTZ,
  is_late BOOLEAN NOT NULL DEFAULT false,
  auto_score DECIMAL,
  manual_score DECIMAL,
  total_score DECIMAL,
  feedback TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'in_progress',
  graded_by UUID,
  graded_by_name TEXT,
  graded_at TIMESTAMPTZ,
  attachment_urls JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;

-- RLS for assignments
CREATE POLICY "assign_select" ON public.assignments FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "assign_insert" ON public.assignments FOR INSERT WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "assign_update" ON public.assignments FOR UPDATE USING (is_school_admin(auth.uid(), school_id) OR created_by = auth.uid());
CREATE POLICY "assign_delete" ON public.assignments FOR DELETE USING (is_school_admin(auth.uid(), school_id) OR created_by = auth.uid());
CREATE POLICY "assign_super" ON public.assignments FOR ALL USING (is_super_admin(auth.uid()));

-- RLS for assignment_questions
CREATE POLICY "aq_select" ON public.assignment_questions FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "aq_insert" ON public.assignment_questions FOR INSERT WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "aq_update" ON public.assignment_questions FOR UPDATE USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "aq_delete" ON public.assignment_questions FOR DELETE USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "aq_super" ON public.assignment_questions FOR ALL USING (is_super_admin(auth.uid()));

-- RLS for assignment_submissions
CREATE POLICY "as_select" ON public.assignment_submissions FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "as_insert" ON public.assignment_submissions FOR INSERT WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "as_update" ON public.assignment_submissions FOR UPDATE USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "as_delete" ON public.assignment_submissions FOR DELETE USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "as_super" ON public.assignment_submissions FOR ALL USING (is_super_admin(auth.uid()));

-- Storage bucket for attachments
INSERT INTO storage.buckets (id, name, public) VALUES ('assignment-attachments', 'assignment-attachments', false);

-- Storage RLS
CREATE POLICY "assign_attach_select" ON storage.objects FOR SELECT USING (bucket_id = 'assignment-attachments' AND auth.uid() IS NOT NULL);
CREATE POLICY "assign_attach_insert" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'assignment-attachments' AND auth.uid() IS NOT NULL);
CREATE POLICY "assign_attach_delete" ON storage.objects FOR DELETE USING (bucket_id = 'assignment-attachments' AND auth.uid() IS NOT NULL);

-- Updated_at trigger
CREATE TRIGGER update_assignments_updated_at BEFORE UPDATE ON public.assignments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
