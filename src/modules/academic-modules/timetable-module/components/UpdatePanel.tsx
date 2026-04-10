import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TimetableChangeLog } from "../types/timetable";
import { Clock, User, RotateCcw } from "lucide-react";

interface UpdatePanelProps {
  logs: TimetableChangeLog[];
  onRevert: (log: TimetableChangeLog) => void;
  canRevert: boolean;
}

const getChangeTypeBadge = (type: string) => {
  const map: Record<string, { variant: "default" | "secondary" | "outline" | "destructive"; label: string }> = {
    edit: { variant: "default", label: "Edit" },
    create: { variant: "secondary", label: "Create" },
    "auto-generate": { variant: "outline", label: "Auto-Gen" },
    revert: { variant: "outline", label: "Revert" },
    delete: { variant: "destructive", label: "Delete" },
    upload: { variant: "secondary", label: "Upload" },
  };
  return map[type] || { variant: "outline" as const, label: type };
};

export const UpdatePanel = ({ logs, onRevert, canRevert }: UpdatePanelProps) => {
  const formatTimestamp = (timestamp: string) => {
    return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(timestamp));
  };

  return (
    <Card className="p-6 shadow-lg border-border h-full">
      <h3 className="text-xl font-bold mb-4 text-foreground">Update History</h3>
      <ScrollArea className="h-[600px] pr-4">
        <div className="space-y-3">
          {logs.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">No changes recorded yet</p>
          )}
          {logs.map((log) => {
            const badgeInfo = getChangeTypeBadge(log.change_type);
            const details = log.new_data as Record<string, unknown> | null;
            return (
              <div key={log.id} className="border border-border rounded-lg p-3 hover:bg-muted/50 transition-colors">
                <div className="flex items-start justify-between mb-1">
                  <Badge variant={badgeInfo.variant}>{badgeInfo.label}</Badge>
                  {canRevert && log.change_type !== "revert" && log.previous_data && (
                    <Button variant="ghost" size="sm" className="h-6 text-xs gap-1 text-destructive hover:text-destructive" onClick={() => onRevert(log)}>
                      <RotateCcw className="h-3 w-3" />
                      Revert
                    </Button>
                  )}
                </div>
                {details && (
                  <p className="text-xs text-foreground mb-2">
                    {details.class_name && `${details.class_name} ${details.arm || ""}`}
                    {details.subject && ` — ${details.subject}`}
                  </p>
                )}
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                  {log.changed_by_name && (
                    <div className="flex items-center gap-1"><User className="h-2.5 w-2.5" />{log.changed_by_name}</div>
                  )}
                  <div className="flex items-center gap-1"><Clock className="h-2.5 w-2.5" />{formatTimestamp(log.created_at)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </Card>
  );
};
