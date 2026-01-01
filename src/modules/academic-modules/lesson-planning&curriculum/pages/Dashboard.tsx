import { Card } from "@/components/ui/card";
import { BookOpen, Calendar, Library, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const stats = [
    {
      title: "Total Lesson Plans",
      value: "24",
      icon: BookOpen,
      color: "bg-primary",
      link: "/lesson-plans",
    },
    {
      title: "This Week's Lessons",
      value: "8",
      icon: Calendar,
      color: "bg-secondary",
      link: "/planner",
    },
    {
      title: "Curriculum Topics",
      value: "156",
      icon: Library,
      color: "bg-accent",
      link: "/curriculum",
    },
    {
      title: "Completion Rate",
      value: "87%",
      icon: TrendingUp,
      color: "bg-primary",
      link: "/",
    },
  ];

  const recentActivity = [
    { action: "Lesson Plan Created", details: "Grade 5 Mathematics - Fractions", time: "2 hours ago", staff: "John Doe" },
    { action: "Curriculum Updated", details: "Environmental Science for Grade 6", time: "5 hours ago", staff: "Jane Smith" },
    { action: "Lesson Plan Submitted", details: "English Literature - Shakespeare", time: "1 day ago", staff: "Mike Johnson" },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.title} to={stat.link}>
              <Card className="p-6 transition-all hover:shadow-lg hover:-translate-y-1 cursor-pointer">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <p className="mt-2 text-3xl font-bold text-foreground">{stat.value}</p>
                  </div>
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Recent Activity */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {recentActivity.map((activity, index) => (
            <div key={index} className="flex items-start gap-4 pb-4 border-b last:border-0 last:pb-0">
              <div className="h-2 w-2 mt-2 rounded-full bg-primary flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground">{activity.action}</p>
                <p className="text-sm text-muted-foreground">{activity.details}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">{activity.staff}</span>
                  <span className="text-xs text-muted-foreground">•</span>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
