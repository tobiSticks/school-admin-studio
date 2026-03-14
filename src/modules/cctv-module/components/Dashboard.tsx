import { Monitor, Activity, AlertTriangle, CheckCircle, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DashboardProps {
  totalCameras: number;
  onlineCameras: number;
  unreadAlerts: number;
  groupCount: number;
}

const Dashboard = ({ totalCameras, onlineCameras, unreadAlerts, groupCount }: DashboardProps) => {
  return (
    <div className="bg-gradient-to-r from-card to-card/80 border-b border-border shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <Monitor className="h-7 w-7 text-primary" />
            <h1 className="text-xl font-bold text-foreground">CCTV Monitoring</h1>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border">
              <Activity className="h-4 w-4 text-green-500" />
              <span className="text-sm text-foreground font-medium">{onlineCameras}/{totalCameras} Online</span>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border">
              <Layers className="h-4 w-4 text-primary" />
              <span className="text-sm text-foreground font-medium">{groupCount} Groups</span>
            </div>

            {unreadAlerts > 0 ? (
              <Badge variant="destructive" className="flex items-center gap-1 px-3 py-1.5">
                <AlertTriangle className="h-3.5 w-3.5" />
                {unreadAlerts} Alert{unreadAlerts > 1 ? "s" : ""}
              </Badge>
            ) : (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm text-foreground font-medium">All Clear</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
