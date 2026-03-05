
CREATE TABLE public.password_change_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_user_id uuid NOT NULL,
  changed_by uuid NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now(),
  change_type text NOT NULL DEFAULT 'manual_set',
  school_id uuid REFERENCES public.schools(id)
);

ALTER TABLE public.password_change_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "School admins can view password logs" ON public.password_change_logs
  FOR SELECT USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Super admins can view all password logs" ON public.password_change_logs
  FOR SELECT USING (is_super_admin(auth.uid()));

CREATE POLICY "Edge functions can insert password logs" ON public.password_change_logs
  FOR INSERT WITH CHECK (true);

CREATE INDEX idx_password_change_logs_target ON public.password_change_logs(target_user_id);
