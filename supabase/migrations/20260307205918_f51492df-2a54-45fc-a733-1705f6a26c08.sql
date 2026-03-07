
-- BrainGenie Question Banks
CREATE TABLE public.braingenie_question_banks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  class_level TEXT NOT NULL DEFAULT '',
  exam_board TEXT NOT NULL DEFAULT 'custom',
  term TEXT DEFAULT '',
  academic_session TEXT DEFAULT '',
  source_document_name TEXT DEFAULT '',
  total_questions INTEGER NOT NULL DEFAULT 0,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- BrainGenie Questions
CREATE TABLE public.braingenie_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_id UUID NOT NULL REFERENCES public.braingenie_question_banks(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL DEFAULT 1,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'objective',
  option_a TEXT,
  option_b TEXT,
  option_c TEXT,
  option_d TEXT,
  option_e TEXT,
  correct_answer TEXT,
  marks INTEGER DEFAULT 1,
  cognitive_level TEXT DEFAULT 'knowledge',
  section TEXT DEFAULT 'A',
  model_answer TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.braingenie_question_banks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.braingenie_questions ENABLE ROW LEVEL SECURITY;

-- RLS for question_banks
CREATE POLICY "bg_banks_select" ON public.braingenie_question_banks FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "bg_banks_insert" ON public.braingenie_question_banks FOR INSERT WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "bg_banks_update" ON public.braingenie_question_banks FOR UPDATE USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "bg_banks_delete" ON public.braingenie_question_banks FOR DELETE USING (is_school_admin(auth.uid(), school_id) OR created_by = auth.uid());
CREATE POLICY "bg_banks_super" ON public.braingenie_question_banks FOR ALL USING (is_super_admin(auth.uid()));

-- RLS for questions
CREATE POLICY "bg_questions_select" ON public.braingenie_questions FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "bg_questions_insert" ON public.braingenie_questions FOR INSERT WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "bg_questions_update" ON public.braingenie_questions FOR UPDATE USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "bg_questions_delete" ON public.braingenie_questions FOR DELETE USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "bg_questions_super" ON public.braingenie_questions FOR ALL USING (is_super_admin(auth.uid()));
