import { Monitor, Activity, AlertTriangle, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface DashboardProps {
  activeRole: string;
  totalCameras: number;
  activeCameras: number;
  alerts: number;
}

const Dashboard = ({ activeRole, totalCameras, activeCameras, alerts }: DashboardProps) => {
  return (
    <div className="bg-gradient-to-r from-card to-card/80 border-b border-border shadow-lg">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Monitor className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">CCTV Monitoring System</h1>
            </div>
            <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
              {activeRole}
            </Badge>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-control-bg border border-border">
              <Activity className="h-5 w-5 text-success" />
              <div className="text-sm">
                <div className="text-muted-foreground">Active Cameras</div>
                <div className="font-semibold text-foreground">{activeCameras} / {totalCameras}</div>
              </div>
            </div>

            {alerts > 0 ? (
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-alert border border-destructive/30 animate-pulse">
                <AlertTriangle className="h-5 w-5 text-destructive" />
                <div className="text-sm">
                  <div className="text-muted-foreground">Alerts</div>
                  <div className="font-semibold text-destructive">{alerts} Active</div>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-control-bg border border-border">
                <CheckCircle className="h-5 w-5 text-success" />
                <div className="text-sm">
                  <div className="text-muted-foreground">Status</div>
                  <div className="font-semibold text-success">All Clear</div>
                </div>
              </div>
            )}

            <div className="text-sm text-right">
              <div className="text-muted-foreground">Current Time</div>
              <div className="font-semibold text-foreground">
                {new Date().toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
