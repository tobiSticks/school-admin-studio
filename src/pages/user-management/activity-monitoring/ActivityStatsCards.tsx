import { useEffect, useState } from "react";
import { Activity, Users, Monitor, Clock, Zap, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

interface RealtimeStats {
  totalToday: number;
  activeUsers: number;
  activePortals: number;
  lastHour: number;
  lastMinute: number;
  topPortal: string;
}

export const ActivityStatsCards = () => {
  const [stats, setStats] = useState<RealtimeStats>({
    totalToday: 0,
    activeUsers: 0,
    activePortals: 0,
    lastHour: 0,
    lastMinute: 0,
    topPortal: "—",
  });

  const fetchStats = async () => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
    const oneMinuteAgo = new Date(now.getTime() - 60 * 1000).toISOString();

    // Fetch today's logs for stats
    const { data: todayLogs, count } = await supabase
      .from("user_activity_logs")
      .select("user_id, portal, performed_at", { count: "exact" })
      .gte("performed_at", todayStart)
      .order("performed_at", { ascending: false })
      .limit(1000);

    if (todayLogs) {
      const uniqueUsers = new Set(todayLogs.map((l) => l.user_id)).size;
      const uniquePortals = new Set(todayLogs.filter((l) => l.portal).map((l) => l.portal)).size;
      const lastHour = todayLogs.filter((l) => l.performed_at >= oneHourAgo).length;
      const lastMinute = todayLogs.filter((l) => l.performed_at >= oneMinuteAgo).length;

      // Find top portal
      const portalCounts: Record<string, number> = {};
      todayLogs.forEach((l) => {
        if (l.portal) portalCounts[l.portal] = (portalCounts[l.portal] || 0) + 1;
      });
      const topPortal = Object.entries(portalCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

      setStats({
        totalToday: count || todayLogs.length,
        activeUsers: uniqueUsers,
        activePortals: uniquePortals,
        lastHour,
        lastMinute,
        topPortal,
      });
    }
  };

  useEffect(() => {
    fetchStats();
    // Auto-refresh stats every 15 seconds
    const interval = setInterval(fetchStats, 15000);
    return () => clearInterval(interval);
  }, []);

  // Also refresh on realtime insert
  useEffect(() => {
    const channel = supabase
      .channel("stats-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "user_activity_logs" },
        () => fetchStats()
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const cards = [
    {
      label: "Today's Activities",
      value: stats.totalToday.toLocaleString(),
      icon: Activity,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Active Users",
      value: stats.activeUsers.toString(),
      icon: Users,
      color: "text-accent-foreground",
      bgColor: "bg-accent",
    },
    {
      label: "Active Portals",
      value: stats.activePortals.toString(),
      icon: Monitor,
      color: "text-green-600 dark:text-green-400",
      bgColor: "bg-green-100 dark:bg-green-900/30",
    },
    {
      label: "Last Hour",
      value: stats.lastHour.toString(),
      icon: Clock,
      color: "text-orange-600 dark:text-orange-400",
      bgColor: "bg-orange-100 dark:bg-orange-900/30",
    },
    {
      label: "Per Minute",
      value: stats.lastMinute.toString(),
      icon: Zap,
      color: "text-yellow-600 dark:text-yellow-400",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
      pulse: stats.lastMinute > 0,
    },
    {
      label: "Top Portal",
      value: stats.topPortal,
      icon: TrendingUp,
      color: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-100 dark:bg-purple-900/30",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((stat) => (
        <Card key={stat.label} className="border-border shadow-sm">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className={`p-1.5 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
              {'pulse' in stat && stat.pulse && (
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500" />
                </span>
              )}
            </div>
            <p className="text-xl font-bold text-foreground truncate">{stat.value}</p>
            <p className="text-[10px] text-muted-foreground">{stat.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
