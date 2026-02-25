/**
 * Activity Tracker Hook
 * Automatically logs user activities across all portals to the database.
 * Used as a global provider to capture navigation, clicks, and custom events.
 */

import { useEffect, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface TrackActivityParams {
  action: string;
  actionCategory?: string;
  portal?: string;
  entityType?: string;
  entityId?: string;
  details?: Record<string, unknown>;
}

// Resolve portal from URL path
const resolvePortal = (path: string): string => {
  if (path.includes("parent-portal")) return "Parent";
  if (path.includes("student-portal")) return "Student";
  if (path.includes("teacher-portal")) return "Teacher";
  if (path.includes("principal-portal")) return "Principal";
  if (path.includes("vice-principal-portal")) return "Vice Principal";
  if (path.includes("bursar-portal")) return "Bursar";
  if (path.includes("accountant-portal")) return "Accountant";
  if (path.includes("librarian-portal")) return "Librarian";
  if (path.includes("hr-portal")) return "HR";
  if (path.includes("hod-portal")) return "HOD";
  if (path.includes("super-admin")) return "Super Admin";
  if (path.includes("tenant")) return "Tenant Admin";
  return "Admin Dashboard";
};

// Resolve action category from URL
const resolveCategory = (path: string): string => {
  if (path.includes("user-management")) return "user_management";
  if (path.includes("communication")) return "communication";
  if (path.includes("academic")) return "academic";
  if (path.includes("finance") || path.includes("fee") || path.includes("payment")) return "finance";
  if (path.includes("settings") || path.includes("customization")) return "settings";
  if (path.includes("notification")) return "notification";
  if (path.includes("analytics")) return "analytics";
  return "navigation";
};

// Generate a stable session ID per browser tab
const getSessionId = (): string => {
  let sid = sessionStorage.getItem("activity_session_id");
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem("activity_session_id", sid);
  }
  return sid;
};

export const useActivityTracker = () => {
  const location = useLocation();
  const lastPath = useRef<string>("");
  const userRef = useRef<{ id: string; name: string; role: string; schoolId: string } | null>(null);

  // Load user context once
  useEffect(() => {
    const loadUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role, school_id")
        .eq("user_id", user.id)
        .maybeSingle();

      const schoolId = profile?.school_id ||
        (await supabase.rpc("get_user_school_id", { _user_id: user.id })).data;

      userRef.current = {
        id: user.id,
        name: profile?.full_name || user.email || "Unknown",
        role: profile?.role || "user",
        schoolId: schoolId || "",
      };
    };
    loadUser();
  }, []);

  // Core log function
  const trackActivity = useCallback(async (params: TrackActivityParams) => {
    const u = userRef.current;
    if (!u || !u.schoolId) return;

    const portal = params.portal || resolvePortal(location.pathname);
    const category = params.actionCategory || resolveCategory(location.pathname);

    try {
      await supabase.from("user_activity_logs").insert({
        school_id: u.schoolId,
        user_id: u.id,
        user_name: u.name,
        user_role: u.role,
        portal,
        action: params.action,
        action_category: category,
        entity_type: params.entityType || null,
        entity_id: params.entityId || null,
        details: params.details || null,
        user_agent: navigator.userAgent,
        page_url: window.location.pathname,
        session_id: getSessionId(),
      } as any);
    } catch (e) {
      console.error("Activity tracking error:", e);
    }
  }, [location.pathname]);

  // Auto-track page navigations
  useEffect(() => {
    if (location.pathname === lastPath.current) return;
    lastPath.current = location.pathname;

    trackActivity({
      action: `Visited ${location.pathname}`,
      actionCategory: "navigation",
    });
  }, [location.pathname, trackActivity]);

  return { trackActivity };
};
