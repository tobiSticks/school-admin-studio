import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { EasySignDocument, EasySignSignature } from "../types";

export function useEasySign() {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<EasySignDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string } | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", user.id)
        .maybeSingle();

      setCurrentUser({
        id: user.id,
        name: profile?.full_name || user.email || "Unknown",
        email: user.email || "",
      });

      const { data: sid } = await supabase.rpc("get_user_school_id", { _user_id: user.id });
      if (sid) {
        setSchoolId(sid);
        await loadDocuments(sid);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async (sid: string) => {
    const { data, error } = await supabase
      .from("easysign_documents")
      .select("*")
      .eq("school_id", sid)
      .order("created_at", { ascending: false });

    if (!error && data) {
      // Load signatures for each document
      const docsWithSigs = await Promise.all(
        (data as unknown as EasySignDocument[]).map(async (doc) => {
          const { data: sigs } = await supabase
            .from("easysign_signatures")
            .select("*")
            .eq("document_id", doc.id)
            .order("signed_at", { ascending: true });
          return { ...doc, signatures: (sigs as unknown as EasySignSignature[]) || [] };
        })
      );
      setDocuments(docsWithSigs);
    }
  };

  const uploadDocument = useCallback(async (file: File) => {
    console.log("[EasySign] uploadDocument called, schoolId:", schoolId, "currentUser:", currentUser?.id);
    if (!schoolId || !currentUser) {
      console.error("[EasySign] No school or user context", { schoolId, currentUser });
      toast({ title: "Upload failed", description: "No school or user context found. Please log in again.", variant: "destructive" });
      return null;
    }

    const fileExt = file.name.split(".").pop();
    const filePath = `${schoolId}/${Date.now()}-${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from("easysign-documents")
      .upload(filePath, file);

    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      return null;
    }

    const { data: urlData } = supabase.storage
      .from("easysign-documents")
      .getPublicUrl(filePath);

    const { data, error } = await supabase
      .from("easysign_documents")
      .insert({
        school_id: schoolId,
        uploaded_by: currentUser.id,
        uploader_name: currentUser.name,
        file_name: file.name,
        file_url: filePath,
        file_size: file.size,
        file_type: fileExt || "unknown",
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      toast({ title: "Error saving document", description: error.message, variant: "destructive" });
      return null;
    }

    toast({ title: "Document uploaded", description: `${file.name} uploaded successfully.` });
    await loadDocuments(schoolId);
    return data;
  }, [schoolId, currentUser, toast]);

  const signDocument = useCallback(async (documentId: string, signatureData: string) => {
    if (!currentUser) return false;

    const { error } = await supabase
      .from("easysign_signatures")
      .insert({
        document_id: documentId,
        signer_id: currentUser.id,
        signer_name: currentUser.name,
        signer_email: currentUser.email,
        signature_data: signatureData,
      });

    if (error) {
      toast({ title: "Signing failed", description: error.message, variant: "destructive" });
      return false;
    }

    // Update document status
    await supabase
      .from("easysign_documents")
      .update({ status: "signed" })
      .eq("id", documentId);

    toast({ title: "Document signed", description: "Your signature has been applied." });
    if (schoolId) await loadDocuments(schoolId);
    return true;
  }, [currentUser, schoolId, toast]);

  const deleteDocument = useCallback(async (doc: EasySignDocument) => {
    if (!schoolId) return;

    await supabase.storage.from("easysign-documents").remove([doc.file_url]);
    await supabase.from("easysign_documents").delete().eq("id", doc.id);

    toast({ title: "Document deleted" });
    await loadDocuments(schoolId);
  }, [schoolId, toast]);

  const getDownloadUrl = useCallback(async (filePath: string) => {
    const { data, error } = await supabase.storage
      .from("easysign-documents")
      .createSignedUrl(filePath, 3600);
    if (error) return null;
    return data.signedUrl;
  }, []);

  return {
    documents, loading, currentUser, schoolId,
    uploadDocument, signDocument, deleteDocument, getDownloadUrl,
  };
}
