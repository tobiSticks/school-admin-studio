
-- EasySign documents table
CREATE TABLE public.easysign_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.schools(id),
  uploaded_by UUID NOT NULL,
  uploader_name TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- EasySign signatures table
CREATE TABLE public.easysign_signatures (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  document_id UUID NOT NULL REFERENCES public.easysign_documents(id) ON DELETE CASCADE,
  signer_id UUID NOT NULL,
  signer_name TEXT NOT NULL,
  signer_email TEXT,
  signature_data TEXT NOT NULL,
  signed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ip_address TEXT
);

-- Enable RLS
ALTER TABLE public.easysign_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.easysign_signatures ENABLE ROW LEVEL SECURITY;

-- RLS policies for easysign_documents
CREATE POLICY "School members can view easysign documents"
  ON public.easysign_documents FOR SELECT
  USING (user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "School members can insert easysign documents"
  ON public.easysign_documents FOR INSERT
  WITH CHECK (user_belongs_to_school(auth.uid(), school_id));

CREATE POLICY "School admins can update easysign documents"
  ON public.easysign_documents FOR UPDATE
  USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Document owner can update own documents"
  ON public.easysign_documents FOR UPDATE
  USING (uploaded_by = auth.uid());

CREATE POLICY "School admins can delete easysign documents"
  ON public.easysign_documents FOR DELETE
  USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Super admins can manage all easysign documents"
  ON public.easysign_documents FOR ALL
  USING (is_super_admin(auth.uid()));

-- RLS policies for easysign_signatures
CREATE POLICY "School members can view signatures"
  ON public.easysign_signatures FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.easysign_documents d
    WHERE d.id = document_id
    AND user_belongs_to_school(auth.uid(), d.school_id)
  ));

CREATE POLICY "Authenticated users can insert signatures"
  ON public.easysign_signatures FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Super admins can manage all signatures"
  ON public.easysign_signatures FOR ALL
  USING (is_super_admin(auth.uid()));

-- Storage bucket for easysign files
INSERT INTO storage.buckets (id, name, public) VALUES ('easysign-documents', 'easysign-documents', false);

-- Storage policies
CREATE POLICY "Authenticated users can upload easysign files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'easysign-documents' AND auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can read easysign files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'easysign-documents' AND auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete easysign files"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'easysign-documents' AND auth.uid() IS NOT NULL);

-- Updated_at trigger
CREATE TRIGGER update_easysign_documents_updated_at
  BEFORE UPDATE ON public.easysign_documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
