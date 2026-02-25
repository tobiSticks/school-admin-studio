import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ActivityLog, ActivityFilters } from "./types";
import { useToast } from "@/hooks/use-toast";

export const useActivityMonitoring = () => {
  const { toast } = useToast();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  const pageSize = 50;

  const [filters, setFilters] = useState<ActivityFilters>({
    search: "",
    portal: "All Portals",
    category: "All Categories",
    userRole: "All Roles",
    dateFrom: "",
    dateTo: "",
  });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      let query = supabase
        .from("user_activity_logs")
        .select("*", { count: "exact" })
        .order("performed_at", { ascending: false })
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (filters.search) {
        query = query.or(
          `user_name.ilike.%${filters.search}%,action.ilike.%${filters.search}%,page_url.ilike.%${filters.search}%`
        );
      }
      if (filters.portal !== "All Portals") {
        query = query.eq("portal", filters.portal);
      }
      if (filters.category !== "All Categories") {
        query = query.eq("action_category", filters.category);
      }
      if (filters.userRole !== "All Roles") {
        query = query.eq("user_role", filters.userRole);
      }
      if (filters.dateFrom) {
        query = query.gte("performed_at", `${filters.dateFrom}T00:00:00`);
      }
      if (filters.dateTo) {
        query = query.lte("performed_at", `${filters.dateTo}T23:59:59`);
      }

      const { data, error, count } = await query;

      if (error) throw error;
      setLogs((data || []) as unknown as ActivityLog[]);
      setTotalCount(count || 0);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [page, filters, toast]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("activity-logs-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "user_activity_logs" },
        (payload) => {
          const newLog = payload.new as unknown as ActivityLog;
          if (page === 0) {
            setLogs((prev) => [newLog, ...prev.slice(0, pageSize - 1)]);
            setTotalCount((prev) => prev + 1);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [page]);

  const exportToCSV = useCallback(() => {
    if (logs.length === 0) return;

    const headers = ["Date/Time", "User", "Role", "Portal", "Category", "Action", "Page URL"];
    const rows = logs.map((l) => [
      new Date(l.performed_at).toLocaleString(),
      l.user_name,
      l.user_role || "",
      l.portal || "",
      l.action_category,
      l.action,
      l.page_url || "",
    ]);

    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `activity-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({ title: "Exported", description: `${logs.length} records exported to CSV.` });
  }, [logs, toast]);

  return {
    logs,
    loading,
    totalCount,
    page,
    pageSize,
    setPage,
    filters,
    setFilters,
    fetchLogs,
    exportToCSV,
  };
};
