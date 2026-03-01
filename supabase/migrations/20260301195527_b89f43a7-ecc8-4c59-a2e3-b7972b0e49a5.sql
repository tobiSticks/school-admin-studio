-- Fix easysign_documents policies: drop restrictive, recreate as permissive
DROP POLICY IF EXISTS "School members can insert easysign documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "School members can view easysign documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "Document owner can update own documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "School admins can update easysign documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "School admins can delete easysign documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "Super admins can manage all easysign documents" ON public.easysign_documents;

CREATE POLICY "School members can insert easysign documents" ON public.easysign_documents FOR INSERT WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "School members can view easysign documents" ON public.easysign_documents FOR SELECT USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "Document owner can update own documents" ON public.easysign_documents FOR UPDATE USING (uploaded_by = auth.uid());
CREATE POLICY "School admins can update easysign documents" ON public.easysign_documents FOR UPDATE USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "School admins can delete easysign documents" ON public.easysign_documents FOR DELETE USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "Super admins can manage all easysign documents" ON public.easysign_documents FOR ALL USING (is_super_admin(auth.uid()));

-- Fix easysign_signatures policies
DROP POLICY IF EXISTS "Authenticated users can insert signatures" ON public.easysign_signatures;
DROP POLICY IF EXISTS "School members can view signatures" ON public.easysign_signatures;
DROP POLICY IF EXISTS "Super admins can manage all signatures" ON public.easysign_signatures;

CREATE POLICY "Authenticated users can insert signatures" ON public.easysign_signatures FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "School members can view signatures" ON public.easysign_signatures FOR SELECT USING (EXISTS (SELECT 1 FROM easysign_documents d WHERE d.id = easysign_signatures.document_id AND user_belongs_to_school(auth.uid(), d.school_id)));
CREATE POLICY "Super admins can manage all signatures" ON public.easysign_signatures FOR ALL USING (is_super_admin(auth.uid()));

-- Also allow document owner to delete their own documents
CREATE POLICY "Document owner can delete own documents" ON public.easysign_documents FOR DELETE USING (uploaded_by = auth.uid());