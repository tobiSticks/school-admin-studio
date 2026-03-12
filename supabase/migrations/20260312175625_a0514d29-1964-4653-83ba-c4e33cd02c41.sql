
-- Google Classroom Module Tables

-- 1. gc_courses
CREATE TABLE public.gc_courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  created_by uuid NOT NULL,
  name text NOT NULL,
  section text DEFAULT '',
  description text DEFAULT '',
  room text DEFAULT '',
  course_state text NOT NULL DEFAULT 'active',
  enrollment_code text DEFAULT '',
  student_count integer NOT NULL DEFAULT 0,
  teacher_count integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. gc_coursework
CREATE TABLE public.gc_coursework (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.gc_courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  state text NOT NULL DEFAULT 'draft',
  work_type text NOT NULL DEFAULT 'assignment',
  max_points integer DEFAULT 100,
  due_date date,
  due_time time,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. gc_announcements
CREATE TABLE public.gc_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.gc_courses(id) ON DELETE CASCADE,
  text text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT 'published',
  creator_user_id uuid NOT NULL,
  creator_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. gc_materials
CREATE TABLE public.gc_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.gc_courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text DEFAULT '',
  material_type text NOT NULL DEFAULT 'link',
  material_url text DEFAULT '',
  state text NOT NULL DEFAULT 'published',
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 5. gc_students
CREATE TABLE public.gc_students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.gc_courses(id) ON DELETE CASCADE,
  student_name text NOT NULL,
  student_email text DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. gc_submissions
CREATE TABLE public.gc_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES public.gc_courses(id) ON DELETE CASCADE,
  coursework_id uuid NOT NULL REFERENCES public.gc_coursework(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES public.gc_students(id) ON DELETE CASCADE,
  state text NOT NULL DEFAULT 'new',
  is_late boolean NOT NULL DEFAULT false,
  assigned_grade numeric,
  feedback text DEFAULT '',
  submitted_at timestamptz,
  graded_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.gc_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gc_coursework ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gc_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gc_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gc_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gc_submissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for gc_courses
CREATE POLICY "gc_courses_select" ON public.gc_courses FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_courses_insert" ON public.gc_courses FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_courses_update" ON public.gc_courses FOR UPDATE TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_courses_delete" ON public.gc_courses FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "gc_courses_super" ON public.gc_courses FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for gc_coursework
CREATE POLICY "gc_cw_select" ON public.gc_coursework FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_cw_insert" ON public.gc_coursework FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_cw_update" ON public.gc_coursework FOR UPDATE TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_cw_delete" ON public.gc_coursework FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "gc_cw_super" ON public.gc_coursework FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for gc_announcements
CREATE POLICY "gc_ann_select" ON public.gc_announcements FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_ann_insert" ON public.gc_announcements FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_ann_update" ON public.gc_announcements FOR UPDATE TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_ann_delete" ON public.gc_announcements FOR DELETE TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_ann_super" ON public.gc_announcements FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for gc_materials
CREATE POLICY "gc_mat_select" ON public.gc_materials FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_mat_insert" ON public.gc_materials FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_mat_update" ON public.gc_materials FOR UPDATE TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_mat_delete" ON public.gc_materials FOR DELETE TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_mat_super" ON public.gc_materials FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for gc_students
CREATE POLICY "gc_stu_select" ON public.gc_students FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_stu_insert" ON public.gc_students FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_stu_update" ON public.gc_students FOR UPDATE TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_stu_delete" ON public.gc_students FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "gc_stu_super" ON public.gc_students FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- RLS Policies for gc_submissions
CREATE POLICY "gc_sub_select" ON public.gc_submissions FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_sub_insert" ON public.gc_submissions FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_sub_update" ON public.gc_submissions FOR UPDATE TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "gc_sub_delete" ON public.gc_submissions FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "gc_sub_super" ON public.gc_submissions FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- Enable realtime on gc_submissions
ALTER PUBLICATION supabase_realtime ADD TABLE public.gc_submissions;

-- Updated_at triggers
CREATE TRIGGER gc_courses_updated_at BEFORE UPDATE ON public.gc_courses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER gc_coursework_updated_at BEFORE UPDATE ON public.gc_coursework FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER gc_announcements_updated_at BEFORE UPDATE ON public.gc_announcements FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER gc_materials_updated_at BEFORE UPDATE ON public.gc_materials FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER gc_submissions_updated_at BEFORE UPDATE ON public.gc_submissions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
