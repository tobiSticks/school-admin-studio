
-- Drop ALL existing policies on departments and department_members
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN 
    SELECT policyname, tablename 
    FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename IN ('departments', 'department_members')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP;
END$$;

-- Recreate departments policies AS PERMISSIVE
CREATE POLICY "dept_select" ON public.departments AS PERMISSIVE FOR SELECT TO authenticated USING (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "dept_insert" ON public.departments AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "dept_update" ON public.departments AS PERMISSIVE FOR UPDATE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "dept_delete" ON public.departments AS PERMISSIVE FOR DELETE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "dept_all_super" ON public.departments AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));

-- Recreate department_members policies AS PERMISSIVE
CREATE POLICY "dept_mem_select" ON public.department_members AS PERMISSIVE FOR SELECT TO authenticated USING (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "dept_mem_insert" ON public.department_members AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "dept_mem_update" ON public.department_members AS PERMISSIVE FOR UPDATE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "dept_mem_delete" ON public.department_members AS PERMISSIVE FOR DELETE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "dept_mem_all_super" ON public.department_members AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));
