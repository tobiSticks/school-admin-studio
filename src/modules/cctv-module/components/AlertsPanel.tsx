import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Alert {
  id: string;
  cameraId: string;
  type: "motion" | "breach" | "offline";
  timestamp: Date;
  message: string;
}

interface AlertsPanelProps {
  alerts: Alert[];
  onDismiss: (id: string) => void;
}

const AlertsPanel = ({ alerts, onDismiss }: AlertsPanelProps) => {
  if (alerts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 w-96 max-h-[400px] overflow-y-auto space-y-2 z-50">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className="bg-card border border-destructive/30 rounded-lg p-4 shadow-alert animate-in slide-in-from-right"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="destructive" className="text-xs">
                  {alert.type.toUpperCase()}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {alert.timestamp.toLocaleTimeString()}
                </span>
              </div>
              <p className="text-sm font-semibold text-foreground">{alert.cameraId}</p>
              <p className="text-sm text-muted-foreground">{alert.message}</p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onDismiss(alert.id)}
              className="h-6 w-6 p-0 hover:bg-control-hover flex-shrink-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AlertsPanel;
