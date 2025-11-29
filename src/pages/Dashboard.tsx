/**
 * Dashboard Page
 * Main landing page for Super Admin
 * Displays overview metrics and recent activity
 */

import { StatsCard } from "@/components/dashboard/StatsCard";
import { School, Users, TrendingUp, BadgeDollarSign } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Dashboard() {
  // Mock statistics data
  const stats = [
    {
      title: "Total Schools",
      value: "24",
      change: "+3 this month",
      changeType: "positive" as const,
      icon: School,
      iconColor: "text-primary",
    },
    {
      title: "Active Users",
      value: "12,458",
      change: "+8% from last month",
      changeType: "positive" as const,
      icon: Users,
      iconColor: "text-success",
    },
    {
      title: "Total Students",
      value: "8,942",
      change: "+234 new enrollments",
      changeType: "positive" as const,
      icon: TrendingUp,
      iconColor: "text-accent-foreground",
    },
    {
      title: "Monthly Revenue",
      value: "₦54,320,000",
      change: "+12% from last month",
      changeType: "positive" as const,
      icon: BadgeDollarSign,
      iconColor: "text-warning",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back! Here's an overview of your school management system.
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatsCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Recent Activity Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Schools</CardTitle>
            <CardDescription>Latest schools added to the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Grace International School", date: "2 days ago", status: "Active" },
                { name: "Kings College Lagos", date: "5 days ago", status: "Active" },
                { name: "Corona Secondary School", date: "1 week ago", status: "Active" },
              ].map((school, i) => (
                <div key={i} className="flex items-center justify-between border-b border-border pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium text-foreground">{school.name}</p>
                    <p className="text-sm text-muted-foreground">{school.date}</p>
                  </div>
                  <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success">
                    {school.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
            <CardDescription>Current system status and metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { label: "Server Uptime", value: "99.98%", color: "bg-success" },
                { label: "API Response Time", value: "142ms", color: "bg-success" },
                { label: "Database Load", value: "45%", color: "bg-primary" },
                { label: "Storage Usage", value: "67%", color: "bg-warning" },
              ].map((metric, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{metric.label}</span>
                    <span className="font-medium text-foreground">{metric.value}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full ${metric.color}`}
                      style={{ width: metric.value }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
