import { Card } from "@/components/ui/card";
import { BookOpen, CheckCircle, Clock, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLessonPlans } from "../hooks/useLessonPlans";
import { useCurriculum } from "../hooks/useCurriculum";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  submitted: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const Dashboard = () => {
  const { plans, loading: plansLoading } = useLessonPlans();
  const { topics, loading: topicsLoading } = useCurriculum();

  const totalPlans = plans.length;
  const approvedPlans = plans.filter(p => p.status === "approved").length;
  const pendingPlans = plans.filter(p => p.status === "submitted").length;
  const completedTopics = topics.filter(t => t.is_completed).length;

  const stats = [
    { title: "Total Lesson Plans", value: totalPlans, icon: BookOpen, color: "bg-primary" },
    { title: "Approved", value: approvedPlans, icon: CheckCircle, color: "bg-green-600 dark:bg-green-700" },
    { title: "Pending Review", value: pendingPlans, icon: Clock, color: "bg-yellow-600 dark:bg-yellow-700" },
    { title: "Curriculum Topics", value: topics.length, icon: FileText, color: "bg-accent" },
  ];

  const recentPlans = plans.slice(0, 5);
  const loading = plansLoading || topicsLoading;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Lesson Planning & Curriculum</h2>
          <p className="text-sm text-muted-foreground mt-1">Nigerian Standard Lesson Note Format</p>
        </div>
        <div className="flex gap-2">
          <Link to="/academic/lesson-planning/lesson-plans">
            <Button>Create Lesson Plan</Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {loading ? "—" : stat.value}
                  </p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Curriculum Progress */}
      {topics.length > 0 && (
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">Scheme of Work Progress</h3>
            <Link to="/academic/lesson-planning/curriculum">
              <Button variant="outline" size="sm">View Full Curriculum</Button>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(completedTopics / topics.length) * 100}%` }} />
            </div>
            <span className="text-sm font-medium text-foreground">{completedTopics}/{topics.length}</span>
          </div>
        </Card>
      )}

      {/* Recent Lesson Plans */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground">Recent Lesson Plans</h3>
          <Link to="/academic/lesson-planning/lesson-plans">
            <Button variant="outline" size="sm">View All</Button>
          </Link>
        </div>
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : recentPlans.length === 0 ? (
          <p className="text-sm text-muted-foreground">No lesson plans yet. Create your first one!</p>
        ) : (
          <div className="space-y-3">
            {recentPlans.map(plan => (
              <div key={plan.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                <div className="h-2 w-2 mt-2 rounded-full bg-primary flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-foreground text-sm">{plan.title}</p>
                    <Badge className={statusColors[plan.status] + " text-xs"}>{plan.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {plan.subject} • {plan.class_level} • {plan.term}, Week {plan.week_number}
                  </p>
                  <p className="text-xs text-muted-foreground">{plan.created_by_name} • {new Date(plan.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Quick Links */}
      <div className="grid gap-4 md:grid-cols-3">
        <Link to="/academic/lesson-planning/lesson-plans">
          <Card className="p-5 hover:shadow-md transition-shadow cursor-pointer">
            <BookOpen className="h-8 w-8 text-primary mb-2" />
            <h4 className="font-semibold text-foreground">Lesson Plans</h4>
            <p className="text-xs text-muted-foreground mt-1">Create, edit, and manage lesson notes</p>
          </Card>
        </Link>
        <Link to="/academic/lesson-planning/curriculum">
          <Card className="p-5 hover:shadow-md transition-shadow cursor-pointer">
            <FileText className="h-8 w-8 text-primary mb-2" />
            <h4 className="font-semibold text-foreground">Scheme of Work</h4>
            <p className="text-xs text-muted-foreground mt-1">Term-based curriculum planning</p>
          </Card>
        </Link>
        <Link to="/academic/lesson-planning/weekly">
          <Card className="p-5 hover:shadow-md transition-shadow cursor-pointer">
            <Clock className="h-8 w-8 text-primary mb-2" />
            <h4 className="font-semibold text-foreground">Weekly Planner</h4>
            <p className="text-xs text-muted-foreground mt-1">View lesson plans by week</p>
          </Card>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
