
-- Create lesson_plans table
CREATE TABLE public.lesson_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  created_by uuid NOT NULL,
  created_by_name text NOT NULL DEFAULT '',
  title text NOT NULL,
  subject text NOT NULL DEFAULT '',
  class_level text NOT NULL DEFAULT '',
  term text NOT NULL DEFAULT '1st Term',
  week_number integer NOT NULL DEFAULT 1,
  topic text NOT NULL DEFAULT '',
  sub_topic text NOT NULL DEFAULT '',
  duration_minutes integer NOT NULL DEFAULT 40,
  objectives text[] NOT NULL DEFAULT '{}',
  previous_knowledge text NOT NULL DEFAULT '',
  teaching_aids text NOT NULL DEFAULT '',
  teaching_methods text[] NOT NULL DEFAULT '{}',
  presentation_steps jsonb NOT NULL DEFAULT '[]',
  evaluation text NOT NULL DEFAULT '',
  assignment text NOT NULL DEFAULT '',
  conclusion text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'draft',
  approved_by uuid,
  approved_by_name text,
  approved_at timestamptz,
  rejection_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create curriculum_topics table
CREATE TABLE public.curriculum_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  created_by uuid NOT NULL,
  subject text NOT NULL DEFAULT '',
  class_level text NOT NULL DEFAULT '',
  term text NOT NULL DEFAULT '1st Term',
  week_number integer NOT NULL DEFAULT 1,
  topic text NOT NULL DEFAULT '',
  sub_topic text NOT NULL DEFAULT '',
  learning_objectives text[] NOT NULL DEFAULT '{}',
  learning_activities text[] NOT NULL DEFAULT '{}',
  teaching_resources text[] NOT NULL DEFAULT '{}',
  assessment_methods text[] NOT NULL DEFAULT '{}',
  periods_required integer NOT NULL DEFAULT 1,
  is_completed boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.lesson_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_topics ENABLE ROW LEVEL SECURITY;

-- lesson_plans RLS policies
CREATE POLICY "School admins can manage lesson plans"
  ON public.lesson_plans FOR ALL
  TO authenticated
  USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Super admins can manage all lesson plans"
  ON public.lesson_plans FOR ALL
  TO authenticated
  USING (is_super_admin(auth.uid()));

CREATE POLICY "School members can view lesson plans"
  ON public.lesson_plans FOR SELECT
  TO authenticated
  USING (user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "Staff can insert own lesson plans"
  ON public.lesson_plans FOR INSERT
  TO authenticated
  WITH CHECK (user_belongs_to_school(auth.uid(), school_id) AND created_by = auth.uid());

CREATE POLICY "Staff can update own draft lesson plans"
  ON public.lesson_plans FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid() AND status IN ('draft', 'rejected'));

CREATE POLICY "Staff can delete own draft lesson plans"
  ON public.lesson_plans FOR DELETE
  TO authenticated
  USING (created_by = auth.uid() AND status = 'draft');

-- curriculum_topics RLS policies
CREATE POLICY "School admins can manage curriculum topics"
  ON public.curriculum_topics FOR ALL
  TO authenticated
  USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Super admins can manage all curriculum topics"
  ON public.curriculum_topics FOR ALL
  TO authenticated
  USING (is_super_admin(auth.uid()));

CREATE POLICY "School members can view curriculum topics"
  ON public.curriculum_topics FOR SELECT
  TO authenticated
  USING (user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "Staff can insert curriculum topics"
  ON public.curriculum_topics FOR INSERT
  TO authenticated
  WITH CHECK (user_belongs_to_school(auth.uid(), school_id) AND created_by = auth.uid());

CREATE POLICY "Staff can update own curriculum topics"
  ON public.curriculum_topics FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid());

-- Updated_at triggers
CREATE TRIGGER update_lesson_plans_updated_at
  BEFORE UPDATE ON public.lesson_plans
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_curriculum_topics_updated_at
  BEFORE UPDATE ON public.curriculum_topics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
