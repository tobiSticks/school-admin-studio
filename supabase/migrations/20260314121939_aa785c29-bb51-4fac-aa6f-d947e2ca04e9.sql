
-- CCTV Cameras table
CREATE TABLE public.cctv_cameras (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  camera_name TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  group_name TEXT NOT NULL DEFAULT 'General',
  is_online BOOLEAN NOT NULL DEFAULT true,
  is_ptz BOOLEAN NOT NULL DEFAULT false,
  stream_url TEXT,
  stream_type TEXT NOT NULL DEFAULT 'iframe',
  status TEXT NOT NULL DEFAULT 'active',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- CCTV Alerts table
CREATE TABLE public.cctv_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  camera_id UUID REFERENCES public.cctv_cameras(id) ON DELETE SET NULL,
  alert_type TEXT NOT NULL DEFAULT 'motion',
  message TEXT NOT NULL DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- CCTV Recordings table
CREATE TABLE public.cctv_recordings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  camera_id UUID REFERENCES public.cctv_cameras(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT '',
  recording_url TEXT NOT NULL DEFAULT '',
  start_time TIMESTAMPTZ,
  end_time TIMESTAMPTZ,
  file_size_mb NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.cctv_cameras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cctv_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cctv_recordings ENABLE ROW LEVEL SECURITY;

-- RLS policies for cctv_cameras
CREATE POLICY "Users can view cameras of their school"
  ON public.cctv_cameras FOR SELECT TO authenticated
  USING (public.user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "School admins can insert cameras"
  ON public.cctv_cameras FOR INSERT TO authenticated
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can update cameras"
  ON public.cctv_cameras FOR UPDATE TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can delete cameras"
  ON public.cctv_cameras FOR DELETE TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id));

-- RLS policies for cctv_alerts
CREATE POLICY "Users can view alerts of their school"
  ON public.cctv_alerts FOR SELECT TO authenticated
  USING (public.user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "School admins can insert alerts"
  ON public.cctv_alerts FOR INSERT TO authenticated
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can update alerts"
  ON public.cctv_alerts FOR UPDATE TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can delete alerts"
  ON public.cctv_alerts FOR DELETE TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id));

-- RLS policies for cctv_recordings
CREATE POLICY "Users can view recordings of their school"
  ON public.cctv_recordings FOR SELECT TO authenticated
  USING (public.user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "School admins can insert recordings"
  ON public.cctv_recordings FOR INSERT TO authenticated
  WITH CHECK (public.is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can update recordings"
  ON public.cctv_recordings FOR UPDATE TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can delete recordings"
  ON public.cctv_recordings FOR DELETE TO authenticated
  USING (public.is_school_admin(auth.uid(), school_id));

-- Enable realtime on alerts
ALTER PUBLICATION supabase_realtime ADD TABLE public.cctv_alerts;

-- Updated_at trigger for cameras
CREATE TRIGGER update_cctv_cameras_updated_at
  BEFORE UPDATE ON public.cctv_cameras
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
