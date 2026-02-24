
-- Staff Profiles table for detailed personal/employment data
CREATE TABLE public.staff_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES public.schools(id) ON DELETE CASCADE NOT NULL,
  user_id uuid NOT NULL,
  
  -- Personal Information
  first_name text NOT NULL,
  middle_name text,
  surname text NOT NULL,
  gender text,
  date_of_birth date,
  marital_status text,
  phone text,
  alternate_phone text,
  personal_email text,
  residential_address text,
  state_of_origin text,
  lga text,
  nationality text DEFAULT 'Nigerian',
  religion text,
  blood_group text,
  genotype text,
  
  -- Employment Information
  staff_id_number text,
  department text,
  designation text,
  employment_type text DEFAULT 'full_time',
  date_of_employment date,
  date_of_confirmation date,
  salary_grade text,
  bank_name text,
  bank_account_number text,
  pension_id text,
  tax_id text,
  nhf_id text,
  
  -- Qualifications
  highest_qualification text,
  year_of_graduation text,
  institution text,
  course_of_study text,
  professional_body text,
  
  -- Next of Kin
  nok_name text,
  nok_relationship text,
  nok_phone text,
  nok_address text,
  nok_email text,
  
  -- Photo
  photo_url text,
  
  -- Metadata
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  UNIQUE(school_id, user_id)
);

ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "School admins can manage staff profiles"
  ON public.staff_profiles FOR ALL
  USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Super admins can manage all staff profiles"
  ON public.staff_profiles FOR ALL
  USING (is_super_admin(auth.uid()));

CREATE POLICY "School members can view staff profiles"
  ON public.staff_profiles FOR SELECT
  USING (user_belongs_to_school(auth.uid(), school_id));

-- Document Audit Logs table
CREATE TABLE public.document_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid REFERENCES public.schools(id) ON DELETE CASCADE NOT NULL,
  performed_by uuid NOT NULL,
  performer_name text NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  details jsonb,
  ip_address text,
  performed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.document_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "School admins can view audit logs"
  ON public.document_audit_logs FOR SELECT
  USING (is_school_admin(auth.uid(), school_id));

CREATE POLICY "Super admins can view all audit logs"
  ON public.document_audit_logs FOR SELECT
  USING (is_super_admin(auth.uid()));

CREATE POLICY "Authenticated users can insert audit logs"
  ON public.document_audit_logs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- Add version tracking to staff_documents
ALTER TABLE public.staff_documents ADD COLUMN IF NOT EXISTS version integer DEFAULT 1;
ALTER TABLE public.staff_documents ADD COLUMN IF NOT EXISTS parent_document_id uuid REFERENCES public.staff_documents(id);
ALTER TABLE public.staff_documents ADD COLUMN IF NOT EXISTS is_latest boolean DEFAULT true;

-- Update trigger for staff_profiles
CREATE TRIGGER update_staff_profiles_updated_at
  BEFORE UPDATE ON public.staff_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable realtime for audit logs
ALTER PUBLICATION supabase_realtime ADD TABLE public.document_audit_logs;
