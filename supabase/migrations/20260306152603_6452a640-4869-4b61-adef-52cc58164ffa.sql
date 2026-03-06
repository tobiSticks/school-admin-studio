
-- ============================================
-- Fix ALL easysign RLS policies: EXPLICITLY AS PERMISSIVE
-- ============================================

-- 1. easysign_saved_signatures
DROP POLICY IF EXISTS "Users can view own saved signatures" ON public.easysign_saved_signatures;
DROP POLICY IF EXISTS "Users can insert own saved signatures" ON public.easysign_saved_signatures;
DROP POLICY IF EXISTS "Users can delete own saved signatures" ON public.easysign_saved_signatures;

CREATE POLICY "Users can view own saved signatures" ON public.easysign_saved_signatures AS PERMISSIVE FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can insert own saved signatures" ON public.easysign_saved_signatures AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete own saved signatures" ON public.easysign_saved_signatures AS PERMISSIVE FOR DELETE TO authenticated USING (user_id = auth.uid());

-- 2. easysign_signatures
DROP POLICY IF EXISTS "School members can view signatures" ON public.easysign_signatures;
DROP POLICY IF EXISTS "Authenticated users can insert signatures" ON public.easysign_signatures;
DROP POLICY IF EXISTS "Super admins can manage all signatures" ON public.easysign_signatures;

CREATE POLICY "School members can view signatures" ON public.easysign_signatures AS PERMISSIVE FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM easysign_documents d WHERE d.id = easysign_signatures.document_id AND user_belongs_to_school(auth.uid(), d.school_id)));
CREATE POLICY "Authenticated users can insert signatures" ON public.easysign_signatures AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Super admins can manage all signatures" ON public.easysign_signatures AS PERMISSIVE FOR ALL TO authenticated USING (is_super_admin(auth.uid()));

-- 3. easysign_documents
DROP POLICY IF EXISTS "School members can view easysign documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "School members can insert easysign documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "Document owner can update own documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "Document owner can delete own documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "School admins can update easysign documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "School admins can delete easysign documents" ON public.easysign_documents;
DROP POLICY IF EXISTS "Super admins can manage all easysign documents" ON public.easysign_documents;

CREATE POLICY "School members can view easysign documents" ON public.easysign_documents AS PERMISSIVE FOR SELECT TO authenticated USING (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "School members can insert easysign documents" ON public.easysign_documents AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "Document owner can update own documents" ON public.easysign_documents AS PERMISSIVE FOR UPDATE TO authenticated USING (uploaded_by = auth.uid());
CREATE POLICY "Document owner can delete own documents" ON public.easysign_documents AS PERMISSIVE FOR DELETE TO authenticated USING (uploaded_by = auth.uid());
CREATE POLICY "School admins can update easysign documents" ON public.easysign_documents AS PERMISSIVE FOR UPDATE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "School admins can delete easysign documents" ON public.easysign_documents AS PERMISSIVE FOR DELETE TO authenticated USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "Super admins can manage all easysign documents" ON public.easysign_documents AS PERMISSIVE FOR ALL TO authenticated USING (is_super_admin(auth.uid()));
