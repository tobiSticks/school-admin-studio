import { Card } from "@/components/ui/card";
import { Users, FileText, TrendingUp, Clock } from "lucide-react";

const stats = [
  {
    title: "Total Students",
    value: "1,247",
    icon: Users,
    change: "+12%",
    changeType: "positive" as const,
  },
  {
    title: "Reports Generated",
    value: "342",
    icon: FileText,
    change: "+23%",
    changeType: "positive" as const,
  },
  {
    title: "Average Performance",
    value: "85.3%",
    icon: TrendingUp,
    change: "+5.2%",
    changeType: "positive" as const,
  },
  {
    title: "Pending Reviews",
    value: "18",
    icon: Clock,
    change: "-8",
    changeType: "neutral" as const,
  },
];

export const Dashboard = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-foreground">Dashboard</h2>
        <p className="text-muted-foreground mt-1">
          Overview of school performance and recent activity
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card
            key={stat.title}
            className="p-6 hover:shadow-lg transition-shadow duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className="text-3xl font-bold text-foreground">
                  {stat.value}
                </p>
                <p
                  className={`text-sm font-medium ${
                    stat.changeType === "positive"
                      ? "text-accent"
                      : "text-muted-foreground"
                  }`}
                >
                  {stat.change} from last month
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <stat.icon className="h-6 w-6 text-primary" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {[
              {
                action: "Report generated",
                student: "Emma Johnson - Grade 10A",
                time: "2 hours ago",
              },
              {
                action: "Results updated",
                student: "Class 9B - Mathematics",
                time: "5 hours ago",
              },
              {
                action: "New student added",
                student: "Michael Chen - Grade 11C",
                time: "1 day ago",
              },
            ].map((activity, index) => (
              <div
                key={index}
                className="flex items-start space-x-3 pb-3 border-b last:border-b-0 border-border"
              >
                <div className="h-2 w-2 rounded-full bg-primary mt-2" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-foreground">
                    {activity.action}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {activity.student}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Upcoming Events</h3>
          <div className="space-y-4">
            {[
              {
                event: "Final Exam Period",
                date: "Dec 15-20, 2024",
                type: "exam",
              },
              {
                event: "Report Card Distribution",
                date: "Dec 22, 2024",
                type: "report",
              },
              {
                event: "Parent-Teacher Conference",
                date: "Jan 5, 2025",
                type: "meeting",
              },
            ].map((event, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {event.event}
                  </p>
                  <p className="text-xs text-muted-foreground">{event.date}</p>
                </div>
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Clock className="h-4 w-4 text-primary" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
