import { Activity, Users, Monitor, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ActivityLog } from "./types";

interface Props {
  logs: ActivityLog[];
  totalCount: number;
}

export const ActivityStatsCards = ({ logs, totalCount }: Props) => {
  const uniqueUsers = new Set(logs.map((l) => l.user_id)).size;
  const uniquePortals = new Set(logs.filter((l) => l.portal).map((l) => l.portal)).size;
  
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
  const recentCount = logs.filter((l) => new Date(l.performed_at) >= oneHourAgo).length;

  const stats = [
    {
      label: "Total Activities",
      value: totalCount.toLocaleString(),
      icon: Activity,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      label: "Active Users",
      value: uniqueUsers.toString(),
      icon: Users,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      label: "Active Portals",
      value: uniquePortals.toString(),
      icon: Monitor,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      label: "Last Hour",
      value: recentCount.toString(),
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-border shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`p-2.5 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
