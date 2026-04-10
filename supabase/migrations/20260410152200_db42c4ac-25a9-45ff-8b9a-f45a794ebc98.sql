
-- Create timetable_entries table
CREATE TABLE public.timetable_entries (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  class_name TEXT NOT NULL,
  arm TEXT NOT NULL DEFAULT 'A',
  level TEXT NOT NULL,
  day_of_week TEXT NOT NULL,
  period_number INTEGER NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  subject TEXT,
  teacher_name TEXT,
  classroom TEXT,
  term TEXT NOT NULL DEFAULT 'First Term',
  academic_year TEXT NOT NULL DEFAULT '2025/2026',
  is_break BOOLEAN NOT NULL DEFAULT false,
  break_label TEXT,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(school_id, class_name, arm, day_of_week, period_number, term, academic_year)
);

-- Create timetable_templates table
CREATE TABLE public.timetable_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  level TEXT NOT NULL,
  template_name TEXT NOT NULL,
  periods_per_day INTEGER NOT NULL DEFAULT 7,
  break_config JSONB NOT NULL DEFAULT '[]'::jsonb,
  subjects_list JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create timetable_change_log table
CREATE TABLE public.timetable_change_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  entry_id UUID REFERENCES public.timetable_entries(id) ON DELETE SET NULL,
  changed_by UUID,
  changed_by_name TEXT,
  change_type TEXT NOT NULL,
  previous_data JSONB,
  new_data JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all three tables
ALTER TABLE public.timetable_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_change_log ENABLE ROW LEVEL SECURITY;

-- RLS policies for timetable_entries
CREATE POLICY "Users can view timetable entries for their school"
ON public.timetable_entries FOR SELECT TO authenticated
USING (public.user_belongs_to_school(auth.uid(), school_id) OR public.is_super_admin(auth.uid()));

CREATE POLICY "Users can create timetable entries for their school"
ON public.timetable_entries FOR INSERT TO authenticated
WITH CHECK (public.user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "Users can update timetable entries for their school"
ON public.timetable_entries FOR UPDATE TO authenticated
USING (public.user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "Users can delete timetable entries for their school"
ON public.timetable_entries FOR DELETE TO authenticated
USING (public.user_belongs_to_school(auth.uid(), school_id));

-- RLS policies for timetable_templates
CREATE POLICY "Users can view timetable templates for their school"
ON public.timetable_templates FOR SELECT TO authenticated
USING (public.user_belongs_to_school(auth.uid(), school_id) OR public.is_super_admin(auth.uid()));

CREATE POLICY "Users can create timetable templates for their school"
ON public.timetable_templates FOR INSERT TO authenticated
WITH CHECK (public.user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "Users can update timetable templates for their school"
ON public.timetable_templates FOR UPDATE TO authenticated
USING (public.user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "Users can delete timetable templates for their school"
ON public.timetable_templates FOR DELETE TO authenticated
USING (public.user_belongs_to_school(auth.uid(), school_id));

-- RLS policies for timetable_change_log
CREATE POLICY "Users can view change logs for their school"
ON public.timetable_change_log FOR SELECT TO authenticated
USING (public.user_belongs_to_school(auth.uid(), school_id) OR public.is_super_admin(auth.uid()));

CREATE POLICY "Users can create change logs for their school"
ON public.timetable_change_log FOR INSERT TO authenticated
WITH CHECK (public.user_belongs_to_school(auth.uid(), school_id));

-- Indexes for performance
CREATE INDEX idx_timetable_entries_lookup ON public.timetable_entries(school_id, class_name, arm, term, academic_year);
CREATE INDEX idx_timetable_entries_teacher ON public.timetable_entries(school_id, teacher_name, day_of_week, period_number);
CREATE INDEX idx_timetable_change_log_school ON public.timetable_change_log(school_id, created_at DESC);
CREATE INDEX idx_timetable_templates_school ON public.timetable_templates(school_id, level);

-- Triggers for updated_at
CREATE TRIGGER update_timetable_entries_updated_at
BEFORE UPDATE ON public.timetable_entries
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_timetable_templates_updated_at
BEFORE UPDATE ON public.timetable_templates
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
