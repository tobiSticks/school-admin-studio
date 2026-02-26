import { useEffect, useState, useRef } from "react";
import { format, formatDistanceToNow } from "date-fns";
import { Radio, User, Globe, Clock, ChevronDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/integrations/supabase/client";
import { ActivityLog, CATEGORY_LABELS } from "./types";
import { cn } from "@/lib/utils";

const portalColors: Record<string, string> = {
  Parent: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-300",
  Student: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300",
  Teacher: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300",
  Principal: "bg-violet-100 text-violet-800 dark:bg-violet-900/30 dark:text-violet-300",
  "Vice Principal": "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/30 dark:text-fuchsia-300",
  Bursar: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  Accountant: "bg-lime-100 text-lime-800 dark:bg-lime-900/30 dark:text-lime-300",
  "Admin Dashboard": "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  "Super Admin": "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  HR: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
  HOD: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300",
  Librarian: "bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300",
};

const categoryIcons: Record<string, string> = {
  navigation: "🧭",
  user_management: "👥",
  communication: "💬",
  academic: "📚",
  finance: "💰",
  settings: "⚙️",
  notification: "🔔",
  analytics: "📊",
  general: "📋",
};

interface LiveActivityFeedProps {
  maxItems?: number;
  compact?: boolean;
  onNewActivity?: (log: ActivityLog) => void;
}

export const LiveActivityFeed = ({ maxItems = 50, compact = false, onNewActivity }: LiveActivityFeedProps) => {
  const [feed, setFeed] = useState<ActivityLog[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [newCount, setNewCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pausedFeedRef = useRef<ActivityLog[]>([]);
  const [, setTick] = useState(0);

  // Force re-render every 30s to update relative times
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const loadRecent = async () => {
      const { data } = await supabase
        .from("user_activity_logs")
        .select("*")
        .order("performed_at", { ascending: false })
        .limit(maxItems);
      if (data) setFeed(data as unknown as ActivityLog[]);
    };
    loadRecent();

    const channel = supabase
      .channel("live-activity-feed-v2")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "user_activity_logs" },
        (payload) => {
          const newLog = payload.new as unknown as ActivityLog;
          onNewActivity?.(newLog);

          if (isPaused) {
            pausedFeedRef.current = [newLog, ...pausedFeedRef.current];
            setNewCount((c) => c + 1);
          } else {
            setFeed((prev) => [newLog, ...prev.slice(0, maxItems - 1)]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [maxItems, isPaused, onNewActivity]);

  const resumeFeed = () => {
    setFeed((prev) => [...pausedFeedRef.current, ...prev].slice(0, maxItems));
    pausedFeedRef.current = [];
    setNewCount(0);
    setIsPaused(false);
  };

  return (
    <Card className="border-border h-full flex flex-col">
      <CardHeader className="pb-2 flex-shrink-0">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-destructive" />
            </span>
            Live Activity Stream
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              {feed.length} events
            </Badge>
            <Button
              variant={isPaused ? "default" : "outline"}
              size="sm"
              className="text-xs h-7"
              onClick={() => (isPaused ? resumeFeed() : setIsPaused(true))}
            >
              {isPaused ? `Resume (${newCount} new)` : "Pause"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-hidden">
        {newCount > 0 && isPaused && (
          <button
            onClick={resumeFeed}
            className="w-full py-2 text-xs text-primary bg-primary/5 hover:bg-primary/10 transition-colors flex items-center justify-center gap-1 border-b border-border"
          >
            <ChevronDown className="h-3 w-3" />
            {newCount} new {newCount === 1 ? "activity" : "activities"} — click to load
          </button>
        )}
        <ScrollArea className="h-[calc(100%-0px)]" ref={scrollRef}>
          <div className="divide-y divide-border">
            {feed.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                <Radio className="h-8 w-8 mb-3 opacity-30" />
                <p className="text-sm font-medium">Waiting for activity...</p>
                <p className="text-xs mt-1">User activities will appear here in real-time</p>
              </div>
            ) : (
              feed.map((log, index) => (
                <div
                  key={log.id}
                  className={cn(
                    "px-4 py-3 hover:bg-muted/40 transition-all",
                    index === 0 && "animate-in slide-in-from-top-2 duration-300 bg-primary/5"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-foreground">{log.user_name}</span>
                        {log.portal && (
                          <Badge
                            variant="secondary"
                            className={cn(
                              "text-[10px] px-1.5 py-0 font-medium",
                              portalColors[log.portal] || "bg-muted text-muted-foreground"
                            )}
                          >
                            {log.portal}
                          </Badge>
                        )}
                        {log.user_role && (
                          <span className="text-[10px] text-muted-foreground capitalize">
                            ({log.user_role.replace("_", " ")})
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs">
                          {categoryIcons[log.action_category] || "📋"}
                        </span>
                        <p className="text-sm text-foreground/80">{log.action}</p>
                      </div>
                      {log.page_url && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <Globe className="h-2.5 w-2.5 text-primary/60 shrink-0" />
                          <span className="text-[11px] text-primary/70 font-medium truncate max-w-[300px]">
                            {log.page_url.replace(/^https?:\/\/[^/]+/, "")}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          {formatDistanceToNow(new Date(log.performed_at), { addSuffix: true })}
                        </span>
                        {log.action_category !== "general" && (
                          <Badge variant="outline" className="text-[9px] px-1 py-0 h-4">
                            {CATEGORY_LABELS[log.action_category] || log.action_category}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
