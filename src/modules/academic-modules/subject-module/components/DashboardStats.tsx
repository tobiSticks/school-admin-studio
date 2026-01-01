import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Users, Activity, GraduationCap } from "lucide-react";
import { DashboardStats as Stats } from "@/types/subject";

// Dashboard statistics component
// Displays key metrics at the top of the page in a card-based layout

interface DashboardStatsProps {
  stats: Stats;
}

export const DashboardStats = ({ stats }: DashboardStatsProps) => {
  // Calculate total assigned teachers from subject list
  const statCards = [
    {
      title: "Total Subjects",
      value: stats.totalSubjects,
      icon: BookOpen,
      color: "bg-gradient-primary",
    },
    {
      title: "Assigned Teachers",
      value: stats.totalTeachers,
      icon: Users,
      color: "bg-gradient-secondary",
    },
    {
      title: "Recent Activities",
      value: stats.recentActivities,
      icon: Activity,
      color: "bg-warning",
    },
    {
      title: "Educational Levels",
      value: Object.keys(stats.subjectsByLevel).length,
      icon: GraduationCap,
      color: "bg-primary",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="border-border shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <Icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
