
-- Create storage bucket for school logos
INSERT INTO storage.buckets (id, name, public) VALUES ('school-logos', 'school-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for school-logos bucket
CREATE POLICY "School logos are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'school-logos');

CREATE POLICY "Authenticated users can upload school logos"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'school-logos' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update school logos"
ON storage.objects FOR UPDATE
USING (bucket_id = 'school-logos' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete school logos"
ON storage.objects FOR DELETE
USING (bucket_id = 'school-logos' AND auth.role() = 'authenticated');

-- Logo version history table
CREATE TABLE public.logo_versions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  width INTEGER,
  height INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT false,
  is_favicon BOOLEAN NOT NULL DEFAULT false,
  is_print_logo BOOLEAN NOT NULL DEFAULT false,
  uploaded_by UUID NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.logo_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view logos for their school"
ON public.logo_versions FOR SELECT
USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can insert logos"
ON public.logo_versions FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Admins can update logos"
ON public.logo_versions FOR UPDATE
USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can delete logos"
ON public.logo_versions FOR DELETE
USING (auth.role() = 'authenticated');

-- Logo audit log table
CREATE TABLE public.logo_audit_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  details JSONB,
  performed_by UUID NOT NULL,
  performed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.logo_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs"
ON public.logo_audit_logs FOR SELECT
USING (auth.role() = 'authenticated');

CREATE POLICY "System can insert audit logs"
ON public.logo_audit_logs FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

-- Index for faster queries
CREATE INDEX idx_logo_versions_school_id ON public.logo_versions(school_id);
CREATE INDEX idx_logo_versions_active ON public.logo_versions(is_active);
CREATE INDEX idx_logo_audit_logs_school_id ON public.logo_audit_logs(school_id);
