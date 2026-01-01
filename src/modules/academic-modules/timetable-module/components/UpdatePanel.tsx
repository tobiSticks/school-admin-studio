import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UpdateLog } from "@/types/timetable";
import { Clock, User, RotateCcw } from "lucide-react";

const SAMPLE_LOGS: UpdateLog[] = [
  {
    id: "1",
    changeType: "edit",
    changedBy: "Principal",
    timestamp: "2025-10-14T15:45:00Z",
    changeDetails: "Updated Mathematics class for Primary 3",
  },
  {
    id: "2",
    changeType: "upload",
    changedBy: "Admin",
    timestamp: "2025-10-14T14:30:00Z",
    changeDetails: "Uploaded new timetable via Excel",
  },
  {
    id: "3",
    changeType: "auto-generate",
    changedBy: "Admin",
    timestamp: "2025-10-14T13:00:00Z",
    changeDetails: "Auto-generated timetable for Secondary level",
  },
  {
    id: "4",
    changeType: "revert",
    changedBy: "Admin",
    timestamp: "2025-10-14T12:15:00Z",
    changeDetails: "Reverted changes from 12:00 PM",
  },
];

const getChangeTypeBadge = (type: UpdateLog["changeType"]) => {
  const variants: Record<UpdateLog["changeType"], { variant: "default" | "secondary" | "outline"; label: string }> = {
    edit: { variant: "default", label: "Edit" },
    upload: { variant: "secondary", label: "Upload" },
    "auto-generate": { variant: "outline", label: "Auto-Gen" },
    revert: { variant: "outline", label: "Revert" },
  };
  return variants[type];
};

export const UpdatePanel = () => {
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return new Intl.DateTimeFormat("en-NG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  };

  return (
    <Card className="p-6 shadow-lg border-border h-full">
      <h3 className="text-xl font-bold mb-4 text-foreground">Update History</h3>
      
      <ScrollArea className="h-[600px] pr-4">
        <div className="space-y-4">
          {SAMPLE_LOGS.map((log) => {
            const badgeInfo = getChangeTypeBadge(log.changeType);
            return (
              <div
                key={log.id}
                className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <Badge variant={badgeInfo.variant}>{badgeInfo.label}</Badge>
                  {log.changeType !== "revert" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs gap-1 text-destructive hover:text-destructive"
                      title="Revert this change (Admin only)"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Revert
                    </Button>
                  )}
                </div>
                
                <p className="text-sm text-foreground mb-3">{log.changeDetails}</p>
                
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <User className="h-3 w-3" />
                    {log.changedBy}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatTimestamp(log.timestamp)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </Card>
  );
};
