import { useState } from "react";
import { Card } from "@/components/ui/card";
import { BookOpen, CheckCircle, Clock, FileText, XCircle, FileEdit, Plus, Calendar, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { useLessonPlans, TERMS } from "../hooks/useLessonPlans";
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
  const [filterTerm, setFilterTerm] = useState("");

  const filteredPlans = filterTerm ? plans.filter(p => p.term === filterTerm) : plans;

  const totalPlans = filteredPlans.length;
  const draftPlans = filteredPlans.filter(p => p.status === "draft").length;
  const approvedPlans = filteredPlans.filter(p => p.status === "approved").length;
  const pendingPlans = filteredPlans.filter(p => p.status === "submitted").length;
  const rejectedPlans = filteredPlans.filter(p => p.status === "rejected").length;
  const filteredTopics = filterTerm ? topics.filter(t => t.term === filterTerm) : topics;
  const completedTopics = filteredTopics.filter(t => t.is_completed).length;

  const stats = [
    { title: "Total Plans", value: totalPlans, icon: BookOpen, color: "bg-primary" },
    { title: "Drafts", value: draftPlans, icon: FileEdit, color: "bg-muted-foreground" },
    { title: "Pending Review", value: pendingPlans, icon: Clock, color: "bg-yellow-600 dark:bg-yellow-700" },
    { title: "Approved", value: approvedPlans, icon: CheckCircle, color: "bg-green-600 dark:bg-green-700" },
    { title: "Rejected", value: rejectedPlans, icon: XCircle, color: "bg-red-600 dark:bg-red-700" },
    { title: "Curriculum Topics", value: filteredTopics.length, icon: FileText, color: "bg-accent" },
  ];

  const recentPlans = filteredPlans.slice(0, 5);
  const loading = plansLoading || topicsLoading;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Lesson Planning & Curriculum</h2>
          <p className="text-sm text-muted-foreground mt-1">Nigerian Standard Lesson Note Format</p>
        </div>
        <Select value={filterTerm || "all"} onValueChange={v => setFilterTerm(v === "all" ? "" : v)}>
          <SelectTrigger className="w-36"><SelectValue placeholder="All Terms" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Terms</SelectItem>
            {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Link to="/academic/lesson-planning/lesson-plans?action=create">
          <Button className="w-full h-auto py-3 gap-2" size="lg">
            <Plus className="h-5 w-5" />
            <div className="text-left">
              <div className="font-semibold">Create Lesson Plan</div>
              <div className="text-xs opacity-80">Nigerian standard format</div>
            </div>
          </Button>
        </Link>
        <Link to="/academic/lesson-planning/curriculum?action=add">
          <Button variant="outline" className="w-full h-auto py-3 gap-2" size="lg">
            <Plus className="h-5 w-5" />
            <div className="text-left">
              <div className="font-semibold">Add Curriculum Topic</div>
              <div className="text-xs opacity-60">Scheme of work entry</div>
            </div>
          </Button>
        </Link>
        <Link to="/academic/lesson-planning/weekly">
          <Button variant="outline" className="w-full h-auto py-3 gap-2" size="lg">
            <Calendar className="h-5 w-5" />
            <div className="text-left">
              <div className="font-semibold">Weekly Planner</div>
              <div className="text-xs opacity-60">View by week</div>
            </div>
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold text-foreground mt-1">
                    {loading ? "—" : stat.value}
                  </p>
                </div>
                <div className={`${stat.color} p-2.5 rounded-lg`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Curriculum Progress */}
      {filteredTopics.length > 0 && (
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-foreground">Scheme of Work Progress{filterTerm ? ` — ${filterTerm}` : ""}</h3>
            <Link to="/academic/lesson-planning/curriculum">
              <Button variant="outline" size="sm">View Full Curriculum</Button>
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(completedTopics / filteredTopics.length) * 100}%` }} />
            </div>
            <span className="text-sm font-medium text-foreground">{completedTopics}/{filteredTopics.length}</span>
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
                  {plan.status === "rejected" && plan.rejection_reason && (
                    <p className="text-xs text-destructive mt-0.5">Rejected: {plan.rejection_reason}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{plan.created_by_name} • {new Date(plan.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Quick Links with counts and actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <BookOpen className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-foreground">{loading ? "—" : totalPlans}</span>
          </div>
          <h4 className="font-semibold text-foreground">Lesson Plans</h4>
          <p className="text-xs text-muted-foreground mt-1 mb-3">Create, edit, and manage lesson notes</p>
          <div className="flex gap-2">
            <Link to="/academic/lesson-planning/lesson-plans" className="flex-1">
              <Button variant="outline" size="sm" className="w-full gap-1">View All <ArrowRight className="h-3 w-3" /></Button>
            </Link>
            <Link to="/academic/lesson-planning/lesson-plans?action=create">
              <Button size="sm" className="gap-1"><Plus className="h-3 w-3" /> Create</Button>
            </Link>
          </div>
        </Card>
        <Card className="p-5 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <FileText className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-foreground">{loading ? "—" : filteredTopics.length}</span>
          </div>
          <h4 className="font-semibold text-foreground">Scheme of Work</h4>
          <p className="text-xs text-muted-foreground mt-1 mb-3">{completedTopics} of {filteredTopics.length} topics completed</p>
          <div className="flex gap-2">
            <Link to="/academic/lesson-planning/curriculum" className="flex-1">
              <Button variant="outline" size="sm" className="w-full gap-1">View All <ArrowRight className="h-3 w-3" /></Button>
            </Link>
            <Link to="/academic/lesson-planning/curriculum?action=add">
              <Button size="sm" className="gap-1"><Plus className="h-3 w-3" /> Add</Button>
            </Link>
          </div>
        </Card>
        <Card className="p-5 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between mb-3">
            <Calendar className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold text-foreground">13</span>
          </div>
          <h4 className="font-semibold text-foreground">Weekly Planner</h4>
          <p className="text-xs text-muted-foreground mt-1 mb-3">View lesson plans by week across terms</p>
          <Link to="/academic/lesson-planning/weekly">
            <Button variant="outline" size="sm" className="w-full gap-1">Open Planner <ArrowRight className="h-3 w-3" /></Button>
          </Link>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
