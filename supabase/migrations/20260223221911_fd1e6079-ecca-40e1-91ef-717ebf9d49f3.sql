
-- Staff documents table for storing credentials per staff member
CREATE TABLE public.staff_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES public.schools(id) ON DELETE CASCADE NOT NULL,
  user_id uuid NOT NULL,
  document_type text NOT NULL,
  document_title text NOT NULL,
  document_number text,
  issuing_authority text,
  issue_date date,
  expiry_date date,
  file_url text,
  file_name text,
  file_size integer,
  notes text,
  status text NOT NULL DEFAULT 'active',
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.staff_documents ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "School members can view staff documents"
  ON public.staff_documents FOR SELECT
  USING (user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "School admins can insert staff documents"
  ON public.staff_documents FOR INSERT
  WITH CHECK (is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can update staff documents"
  ON public.staff_documents FOR UPDATE
  USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "School admins can delete staff documents"
  ON public.staff_documents FOR DELETE
  USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Super admins can manage all staff documents"
  ON public.staff_documents FOR ALL
  USING (is_super_admin(auth.uid()));

-- Updated_at trigger
CREATE TRIGGER update_staff_documents_updated_at
  BEFORE UPDATE ON public.staff_documents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create storage bucket for staff document files
INSERT INTO storage.buckets (id, name, public) VALUES ('staff-documents', 'staff-documents', false);

-- Storage RLS for staff-documents bucket
CREATE POLICY "Authenticated users can upload staff documents"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'staff-documents' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can view staff documents"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'staff-documents' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete staff documents"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'staff-documents' AND auth.role() = 'authenticated');
