
-- Create user_activity_logs table for tracking all user activities across portals
CREATE TABLE public.user_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES public.schools(id) ON DELETE CASCADE NOT NULL,
  user_id uuid NOT NULL,
  user_name text NOT NULL,
  user_role text,
  portal text,
  action text NOT NULL,
  action_category text NOT NULL DEFAULT 'general',
  entity_type text,
  entity_id text,
  details jsonb,
  ip_address text,
  user_agent text,
  page_url text,
  session_id text,
  performed_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for fast querying
CREATE INDEX idx_activity_logs_school_id ON public.user_activity_logs(school_id);
CREATE INDEX idx_activity_logs_user_id ON public.user_activity_logs(user_id);
CREATE INDEX idx_activity_logs_performed_at ON public.user_activity_logs(performed_at DESC);
CREATE INDEX idx_activity_logs_action_category ON public.user_activity_logs(action_category);
CREATE INDEX idx_activity_logs_portal ON public.user_activity_logs(portal);

-- Enable RLS
ALTER TABLE public.user_activity_logs ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "School admins can view activity logs"
  ON public.user_activity_logs FOR SELECT
  USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Super admins can view all activity logs"
  ON public.user_activity_logs FOR SELECT
  USING (is_super_admin(auth.uid()));

CREATE POLICY "Authenticated users can insert activity logs"
  ON public.user_activity_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_activity_logs;
