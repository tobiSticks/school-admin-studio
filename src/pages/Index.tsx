import { Users, BookOpen, DollarSign, Calendar, TrendingUp, Clock } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/currency";

const Index = () => {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-2">
          Welcome to your school management system
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value="2,845"
          icon={Users}
          description="Enrolled students"
          trend="↑ 12% from last month"
        />
        <StatCard
          title="Active Teachers"
          value="156"
          icon={BookOpen}
          description="Teaching staff"
          trend="↑ 3% from last month"
        />
        <StatCard
          title="Revenue This Month"
          value={formatCurrency(48250)}
          icon={DollarSign}
          description="Fee collection"
          trend="↑ 8% from last month"
        />
        <StatCard
          title="Upcoming Events"
          value="12"
          icon={Calendar}
          description="This month"
          trend="5 this week"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates from your school</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  title: "New student enrollment",
                  description: "Sarah Johnson enrolled in Grade 10-A",
                  time: "2 hours ago",
                },
                {
                  title: "Fee payment received",
                  description: `Payment of ${formatCurrency(500)} from John Doe (Grade 9-B)`,
                  time: "4 hours ago",
                },
                {
                  title: "Teacher attendance marked",
                  description: "All teachers marked present for today",
                  time: "6 hours ago",
                },
                {
                  title: "Exam schedule published",
                  description: "Mid-term exam schedule for all grades published",
                  time: "1 day ago",
                },
              ].map((activity, index) => (
                <div
                  key={index}
                  className="flex items-start gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">{activity.title}</p>
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {activity.time}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>Key performance indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Student Attendance</span>
                  <span className="text-sm font-bold text-primary">94%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[94%]" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Teacher Attendance</span>
                  <span className="text-sm font-bold text-primary">98%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[98%]" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Fee Collection</span>
                  <span className="text-sm font-bold text-accent">87%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-accent w-[87%]" />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Academic Progress</span>
                  <span className="text-sm font-bold text-primary">91%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[91%]" />
                </div>
              </div>
              <div className="pt-4 border-t">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  <span>Overall performance is excellent</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Index;
