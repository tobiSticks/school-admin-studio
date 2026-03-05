
DROP POLICY "Edge functions can insert password logs" ON public.password_change_logs;
CREATE POLICY "Admins can insert password logs" ON public.password_change_logs
  FOR INSERT WITH CHECK (
    is_super_admin(auth.uid()) OR 
    is_school_admin(auth.uid(), school_id)
  );
