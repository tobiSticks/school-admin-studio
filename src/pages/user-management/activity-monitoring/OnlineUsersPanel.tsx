import { useEffect, useState } from "react";
import { Users, User, Circle, Globe, Monitor } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";

interface ActiveUser {
  user_id: string;
  user_name: string;
  user_role: string | null;
  portal: string | null;
  last_action: string;
  last_seen: string;
  page_url: string | null;
  action_category: string;
}

const formatPageUrl = (url: string | null): string => {
  if (!url) return "";
  // Extract meaningful page name from URL path
  const path = url.replace(/^https?:\/\/[^/]+/, "");
  const segments = path.split("/").filter(Boolean);
  if (segments.length === 0) return "Dashboard";
  // Convert last segment to readable name
  return segments
    .slice(-2)
    .map((s) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))
    .join(" › ");
};

export const OnlineUsersPanel = () => {
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);

  const fetchActiveUsers = async () => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    const { data } = await supabase
      .from("user_activity_logs")
      .select("user_id, user_name, user_role, portal, action, action_category, page_url, performed_at")
      .gte("performed_at", fiveMinutesAgo)
      .order("performed_at", { ascending: false })
      .limit(200);

    if (data) {
      // Deduplicate by user_id, keep most recent
      const userMap = new Map<string, ActiveUser>();
      data.forEach((log) => {
        if (!userMap.has(log.user_id)) {
          userMap.set(log.user_id, {
            user_id: log.user_id,
            user_name: log.user_name,
            user_role: log.user_role,
            portal: log.portal,
            last_action: log.action,
            last_seen: log.performed_at,
            page_url: log.page_url,
            action_category: log.action_category,
          });
        }
      });
      setActiveUsers(Array.from(userMap.values()));
    }
  };

  useEffect(() => {
    fetchActiveUsers();
    const interval = setInterval(fetchActiveUsers, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel("online-users-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "user_activity_logs" },
        () => fetchActiveUsers()
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <Card className="border-border h-full flex flex-col">
      <CardHeader className="pb-2 flex-shrink-0">
        <CardTitle className="text-base flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          Online Now
          <Badge variant="secondary" className="ml-auto text-xs">
            {activeUsers.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          {activeUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Users className="h-6 w-6 mb-2 opacity-30" />
              <p className="text-xs">No users online</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {activeUsers.map((user) => (
                <div key={user.user_id} className="px-4 py-2.5 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-3.5 w-3.5 text-primary" />
                      </div>
                      <Circle className="h-2.5 w-2.5 text-green-500 fill-green-500 absolute -bottom-0.5 -right-0.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-foreground truncate">{user.user_name}</span>
                        {user.portal && (
                          <Badge variant="outline" className="text-[9px] px-1 py-0 h-3.5">
                            {user.portal}
                          </Badge>
                        )}
                      </div>
                      {user.page_url && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <Monitor className="h-2.5 w-2.5 text-primary/60 shrink-0" />
                          <span className="text-[11px] text-primary/80 font-medium truncate">
                            {formatPageUrl(user.page_url)}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-muted-foreground truncate">
                          {user.last_action}
                        </span>
                        <span className="text-[9px] text-muted-foreground/60">
                          · {formatDistanceToNow(new Date(user.last_seen), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
