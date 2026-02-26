import { useEffect, useState } from "react";
import { Users, User, Circle } from "lucide-react";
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
}

export const OnlineUsersPanel = () => {
  const [activeUsers, setActiveUsers] = useState<ActiveUser[]>([]);

  const fetchActiveUsers = async () => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    const { data } = await supabase
      .from("user_activity_logs")
      .select("user_id, user_name, user_role, portal, action, performed_at")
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
                      </div>
                      <div className="flex items-center gap-1.5">
                        {user.portal && (
                          <Badge variant="outline" className="text-[9px] px-1 py-0 h-3.5">
                            {user.portal}
                          </Badge>
                        )}
                        <span className="text-[10px] text-muted-foreground truncate">
                          {user.last_action}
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
