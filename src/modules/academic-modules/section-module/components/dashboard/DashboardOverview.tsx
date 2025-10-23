/**
 * DashboardOverview Component
 * 
 * Main dashboard view with key metrics and statistics
 * Provides at-a-glance overview of the section management system
 * Positioned at the top of the main content area
 * 
 * Created: 2025-10-18 12:00 PM
 * Author: John Doe
 */

import { StatCard } from "./StatCard";
import { BookOpen, Users, UserCheck, TrendingUp, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function DashboardOverview() {
  // Mock statistics - would be fetched from backend
  const stats = [
    {
      title: "Total Sections",
      value: 24,
      subtitle: "Active sections",
      icon: BookOpen,
      trend: { value: 12, isPositive: true },
      iconColor: "bg-primary",
    },
    {
      title: "Total Students",
      value: 687,
      subtitle: "Enrolled students",
      icon: Users,
      trend: { value: 8, isPositive: true },
      iconColor: "bg-secondary",
    },
    {
      title: "Active Teachers",
      value: 45,
      subtitle: "Teaching staff",
      icon: UserCheck,
      trend: { value: 3, isPositive: true },
      iconColor: "bg-info",
    },
    {
      title: "Avg Performance",
      value: "88%",
      subtitle: "Across all sections",
      icon: TrendingUp,
      trend: { value: 5, isPositive: true },
      iconColor: "bg-success",
    },
  ];

  // Mock recent activities - would be fetched from backend
  const recentActivities = [
    { id: 1, type: "section", message: "New section 'Physics A' created", time: "2 hours ago", status: "success" },
    { id: 2, type: "assignment", message: "15 students assigned to Mathematics B", time: "3 hours ago", status: "info" },
    { id: 3, type: "conflict", message: "Schedule conflict detected in Room 204", time: "5 hours ago", status: "warning" },
    { id: 4, type: "performance", message: "Science B achieved 95% performance rate", time: "1 day ago", status: "success" },
  ];

  // Get badge variant based on status
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "success":
        return "default";
      case "warning":
        return "secondary";
      case "info":
        return "outline";
      default:
        return "default";
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-2">
          Welcome back! Here's what's happening with your sections today.
        </p>
      </div>

      {/* Statistics cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <StatCard
            key={index}
            title={stat.title}
            value={stat.value}
            subtitle={stat.subtitle}
            icon={stat.icon}
            trend={stat.trend}
            iconColor={stat.iconColor}
          />
        ))}
      </div>

      {/* Recent activities panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Recent Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Badge variant={getStatusVariant(activity.status)}>
                    {activity.type}
                  </Badge>
                  <span className="text-sm text-foreground">{activity.message}</span>
                </div>
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
