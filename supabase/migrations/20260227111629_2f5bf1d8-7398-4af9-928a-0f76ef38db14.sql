
-- Create departments table
CREATE TABLE public.departments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  hod_user_id uuid,
  hod_name text,
  color text DEFAULT '#3b82f6',
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create department_members table for staff grouping
CREATE TABLE public.department_members (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  department_id uuid NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  staff_name text NOT NULL,
  role_in_department text DEFAULT 'member',
  designation text,
  joined_at timestamp with time zone NOT NULL DEFAULT now(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  UNIQUE(department_id, user_id)
);

-- Enable RLS
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_members ENABLE ROW LEVEL SECURITY;

-- RLS for departments
CREATE POLICY "School members can view departments" ON public.departments
  FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "School admins can insert departments" ON public.departments
  FOR INSERT WITH CHECK (is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can update departments" ON public.departments
  FOR UPDATE USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can delete departments" ON public.departments
  FOR DELETE USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Super admins can manage all departments" ON public.departments
  FOR ALL USING (is_super_admin(auth.uid()));

-- RLS for department_members
CREATE POLICY "School members can view department members" ON public.department_members
  FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "School admins can insert department members" ON public.department_members
  FOR INSERT WITH CHECK (is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can update department members" ON public.department_members
  FOR UPDATE USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can delete department members" ON public.department_members
  FOR DELETE USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Super admins can manage all department members" ON public.department_members
  FOR ALL USING (is_super_admin(auth.uid()));

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.departments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.department_members;

-- Updated_at trigger
CREATE TRIGGER update_departments_updated_at
  BEFORE UPDATE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
