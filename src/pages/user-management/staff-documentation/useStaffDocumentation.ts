import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { StaffDocument, StaffProfile, StaffUser, AuditLog } from "./types";

export function useStaffDocumentation() {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<StaffDocument[]>([]);
  const [profiles, setProfiles] = useState<StaffProfile[]>([]);
  const [staffList, setStaffList] = useState<StaffUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string } | null>(null);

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

      setCurrentUser({ id: user.id, name: profile?.full_name || user.email || "Unknown" });

      const { data: sid } = await supabase.rpc("get_user_school_id", { _user_id: user.id });
      if (sid) {
        setSchoolId(sid);
        await Promise.all([
          loadDocuments(sid),
          loadStaffList(sid),
          loadProfiles(sid),
          loadAuditLogs(sid),
        ]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadDocuments = async (sid: string) => {
    const { data, error } = await supabase
      .from("staff_documents")
      .select("*")
      .eq("school_id", sid)
      .order("created_at", { ascending: false });
    if (!error && data) setDocuments(data as unknown as StaffDocument[]);
  };

  const loadStaffList = async (sid: string) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("user_id, full_name, email")
      .eq("school_id", sid);
    if (!error && data) setStaffList(data);
  };

  const loadProfiles = async (sid: string) => {
    const { data, error } = await supabase
      .from("staff_profiles")
      .select("*")
      .eq("school_id", sid)
      .order("surname", { ascending: true });
    if (!error && data) setProfiles(data as unknown as StaffProfile[]);
  };

  const loadAuditLogs = async (sid: string) => {
    const { data, error } = await supabase
      .from("document_audit_logs")
      .select("*")
      .eq("school_id", sid)
      .order("performed_at", { ascending: false })
      .limit(200);
    if (!error && data) setAuditLogs(data as unknown as AuditLog[]);
  };

  const logActivity = useCallback(async (
    action: string,
    entityType: string,
    entityId?: string,
    details?: any
  ) => {
    if (!schoolId || !currentUser) return;
    await supabase.from("document_audit_logs").insert({
      school_id: schoolId,
      performed_by: currentUser.id,
      performer_name: currentUser.name,
      action,
      entity_type: entityType,
      entity_id: entityId || null,
      details: details || null,
    });
    if (schoolId) loadAuditLogs(schoolId);
  }, [schoolId, currentUser]);

  const refresh = useCallback(async () => {
    if (!schoolId) return;
    await Promise.all([
      loadDocuments(schoolId),
      loadProfiles(schoolId),
      loadAuditLogs(schoolId),
    ]);
  }, [schoolId]);

  return {
    documents, profiles, staffList, auditLogs, loading,
    schoolId, currentUser, toast, refresh, logActivity,
    loadDocuments, loadProfiles,
  };
}
