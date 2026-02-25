import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Radio, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { ActivityLog } from "./types";

export const LiveActivityFeed = () => {
  const [feed, setFeed] = useState<ActivityLog[]>([]);

  useEffect(() => {
    // Load last 10 entries
    const loadRecent = async () => {
      const { data } = await supabase
        .from("user_activity_logs")
        .select("*")
        .order("performed_at", { ascending: false })
        .limit(10);
      if (data) setFeed(data as unknown as ActivityLog[]);
    };
    loadRecent();

    // Subscribe to realtime
    const channel = supabase
      .channel("live-activity-feed")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "user_activity_logs" },
        (payload) => {
          const newLog = payload.new as unknown as ActivityLog;
          setFeed((prev) => [newLog, ...prev.slice(0, 9)]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <Card className="border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Radio className="h-4 w-4 text-destructive animate-pulse" />
          Live Activity Feed
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="max-h-[400px] overflow-y-auto divide-y divide-border">
          {feed.length === 0 ? (
            <p className="text-sm text-muted-foreground p-4 text-center">
              No recent activity yet.
            </p>
          ) : (
            feed.map((log) => (
              <div key={log.id} className="px-4 py-3 hover:bg-muted/30 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm text-foreground">{log.user_name}</span>
                      {log.portal && (
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                          {log.portal}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{log.action}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {format(new Date(log.performed_at), "MMM dd, hh:mm:ss a")}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
};
