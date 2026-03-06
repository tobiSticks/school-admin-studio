import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { EasySignDocument, EasySignSignature, SavedSignature, PlacedSignature } from "../types";

export function useEasySign() {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<EasySignDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [savedSignatures, setSavedSignatures] = useState<SavedSignature[]>([]);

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

      // Load saved signatures
      await loadSavedSignatures(user.id);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadSavedSignatures = async (userId: string) => {
    const { data } = await supabase
      .from("easysign_saved_signatures")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (data) setSavedSignatures(data as unknown as SavedSignature[]);
  };

  const loadDocuments = async (sid: string) => {
    const { data, error } = await supabase
      .from("easysign_documents")
      .select("*")
      .eq("school_id", sid)
      .order("created_at", { ascending: false });

    if (!error && data) {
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
    if (!schoolId || !currentUser) {
      toast({ title: "Upload failed", description: "No school or user context found. Please reload.", variant: "destructive" });
      return null;
    }

    const MAX_SIZE = 20 * 1024 * 1024; // 20MB
    if (file.size > MAX_SIZE) {
      toast({ title: "File too large", description: `${file.name} exceeds 20MB limit.`, variant: "destructive" });
      return null;
    }

    const fileExt = file.name.split(".").pop();
    const filePath = `${schoolId}/${Date.now()}-${file.name}`;

    console.log("[EasySign] Uploading to storage:", filePath, "size:", file.size);

    const { error: uploadError } = await supabase.storage
      .from("easysign-documents")
      .upload(filePath, file);

    if (uploadError) {
      console.error("[EasySign] Storage upload error:", uploadError);
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      return null;
    }

    console.log("[EasySign] Storage upload success, saving record...");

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
      console.error("[EasySign] DB insert error:", error);
      toast({ title: "Error saving document", description: error.message, variant: "destructive" });
      return null;
    }

    console.log("[EasySign] Document saved:", data?.id);
    toast({ title: "Document uploaded", description: `${file.name} uploaded successfully.` });
    await loadDocuments(schoolId);
    return data;
  }, [schoolId, currentUser, toast]);

  const signDocument = useCallback(async (
    documentId: string,
    signatures: PlacedSignature[]
  ) => {
    if (!currentUser || signatures.length === 0) return false;

    try {
      for (const sig of signatures) {
        const { error } = await supabase
          .from("easysign_signatures")
          .insert({
            document_id: documentId,
            signer_id: currentUser.id,
            signer_name: currentUser.name,
            signer_email: currentUser.email,
            signature_data: sig.dataUrl,
            position_x: sig.x,
            position_y: sig.y,
            position_page: sig.pageIndex,
            width: sig.width,
            height: sig.height,
          });

        if (error) {
          toast({ title: "Signing failed", description: error.message, variant: "destructive" });
          return false;
        }
      }

      await supabase
        .from("easysign_documents")
        .update({ status: "signed" })
        .eq("id", documentId);

      toast({ title: "Document signed", description: `${signatures.length} signature(s) applied.` });
      if (schoolId) await loadDocuments(schoolId);
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  }, [currentUser, schoolId, toast]);

  const saveSignature = useCallback(async (signatureData: string, label?: string) => {
    if (!currentUser) return;
    const { error } = await supabase
      .from("easysign_saved_signatures")
      .insert({
        user_id: currentUser.id,
        signature_data: signatureData,
        label: label || "My Signature",
      });
    if (!error) {
      await loadSavedSignatures(currentUser.id);
      toast({ title: "Signature saved", description: "Available for future use." });
    }
  }, [currentUser, toast]);

  const deleteSavedSignature = useCallback(async (id: string) => {
    const { error } = await supabase
      .from("easysign_saved_signatures")
      .delete()
      .eq("id", id);
    if (!error && currentUser) {
      await loadSavedSignatures(currentUser.id);
      toast({ title: "Saved signature removed" });
    }
  }, [currentUser, toast]);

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
    documents, loading, currentUser, schoolId, savedSignatures,
    uploadDocument, signDocument, deleteDocument, getDownloadUrl,
    saveSignature, deleteSavedSignature,
  };
}
