import { AlertTriangle, Check, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CCTVAlert, CCTVCamera } from "../hooks/useCCTVDB";

interface Props {
  alerts: CCTVAlert[];
  cameras: CCTVCamera[];
  onMarkRead: (id: string) => void;
  onDismiss: (id: string) => void;
}

const typeColors: Record<string, string> = {
  motion: "bg-amber-600",
  breach: "bg-destructive",
  offline: "bg-muted-foreground",
  tamper: "bg-red-700",
};

export default function AlertsLog({ alerts, cameras, onMarkRead, onDismiss }: Props) {
  const getCameraName = (id: string | null) => {
    if (!id) return "Unknown";
    return cameras.find((c) => c.id === id)?.camera_name || "Deleted Camera";
  };

  if (alerts.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <AlertTriangle className="h-12 w-12 mx-auto mb-3 opacity-40" />
        <p>No alerts recorded.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold text-foreground mb-4">Alert History</h2>
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`flex items-start gap-3 p-4 rounded-lg border transition-colors ${
            alert.is_read ? "bg-card border-border" : "bg-accent/10 border-accent/30"
          }`}
        >
          <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Badge className={typeColors[alert.alert_type] || "bg-muted-foreground"}>
                {alert.alert_type.toUpperCase()}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {getCameraName(alert.camera_id)}
              </span>
              <span className="text-xs text-muted-foreground">
                {new Date(alert.created_at).toLocaleString()}
              </span>
              {!alert.is_read && (
                <Badge variant="outline" className="text-xs border-primary text-primary">New</Badge>
              )}
            </div>
            <p className="text-sm text-foreground">{alert.message}</p>
          </div>
          <div className="flex gap-1 flex-shrink-0">
            {!alert.is_read && (
              <Button size="sm" variant="ghost" onClick={() => onMarkRead(alert.id)} title="Mark as read">
                <Eye className="h-4 w-4" />
              </Button>
            )}
            <Button size="sm" variant="ghost" className="text-destructive" onClick={() => onDismiss(alert.id)} title="Dismiss">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
