
-- Drop ALL existing policies on easysign tables (use pg_policies to get exact names)
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN 
    SELECT policyname, tablename 
    FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename IN ('easysign_documents', 'easysign_signatures', 'easysign_saved_signatures')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP;
END$$;

-- Recreate easysign_saved_signatures policies AS PERMISSIVE
CREATE POLICY "easysign_saved_sig_select" ON public.easysign_saved_signatures AS PERMISSIVE FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "easysign_saved_sig_insert" ON public.easysign_saved_signatures AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "easysign_saved_sig_delete" ON public.easysign_saved_signatures AS PERMISSIVE FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Recreate easysign_signatures policies AS PERMISSIVE
CREATE POLICY "easysign_sig_select" ON public.easysign_signatures AS PERMISSIVE FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM easysign_documents d WHERE d.id = easysign_signatures.document_id AND public.user_belongs_to_school(auth.uid(), d.school_id)));
CREATE POLICY "easysign_sig_insert" ON public.easysign_signatures AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "easysign_sig_all_super" ON public.easysign_signatures AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));

-- Recreate easysign_documents policies AS PERMISSIVE
CREATE POLICY "easysign_doc_select" ON public.easysign_documents AS PERMISSIVE FOR SELECT TO authenticated USING (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "easysign_doc_insert" ON public.easysign_documents AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "easysign_doc_update_owner" ON public.easysign_documents AS PERMISSIVE FOR UPDATE TO authenticated USING (uploaded_by = auth.uid());
CREATE POLICY "easysign_doc_delete_owner" ON public.easysign_documents AS PERMISSIVE FOR DELETE TO authenticated USING (uploaded_by = auth.uid());
CREATE POLICY "easysign_doc_update_admin" ON public.easysign_documents AS PERMISSIVE FOR UPDATE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "easysign_doc_delete_admin" ON public.easysign_documents AS PERMISSIVE FOR DELETE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "easysign_doc_all_super" ON public.easysign_documents AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));
