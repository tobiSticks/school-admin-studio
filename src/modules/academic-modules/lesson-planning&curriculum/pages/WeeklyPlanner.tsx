import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChevronLeft, ChevronRight, ArrowLeft, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useLessonPlans, CLASS_LEVELS, TERMS } from "../hooks/useLessonPlans";
import { LessonPlanView } from "../components/LessonPlanView";
import type { LessonPlan } from "../hooks/useLessonPlans";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  submitted: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const WeeklyPlanner = () => {
  const { plans, loading } = useLessonPlans();
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [filterClass, setFilterClass] = useState("");
  const [filterTerm, setFilterTerm] = useState("1st Term");
  const [viewingPlan, setViewingPlan] = useState<LessonPlan | null>(null);

  const weekPlans = plans.filter(p =>
    p.week_number === selectedWeek &&
    p.term === filterTerm &&
    (!filterClass || p.class_level === filterClass)
  );

  const subjects = Array.from(new Set(weekPlans.map(p => p.subject)));

  if (viewingPlan) {
    return <LessonPlanView plan={viewingPlan} onBack={() => setViewingPlan(null)} />;
  }

  return (
    <div className="space-y-4">
      {/* Back + Breadcrumb */}
      <div className="flex items-center gap-2 mb-4">
        <Link to="/academic/lesson-planning">
          <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Lesson Planning
          </Button>
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium text-foreground">Weekly Planner</span>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Weekly Planner</h2>
          <p className="text-sm text-muted-foreground mt-1">View lesson plans organized by week</p>
        </div>
        <div className="flex gap-2 items-center">
          <Button variant="outline" size="icon" disabled={selectedWeek <= 1} onClick={() => setSelectedWeek(w => w - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="font-semibold text-foreground min-w-[80px] text-center">Week {selectedWeek}</span>
          <Button variant="outline" size="icon" disabled={selectedWeek >= 13} onClick={() => setSelectedWeek(w => w + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <Select value={filterTerm} onValueChange={setFilterTerm}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>
            {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterClass} onValueChange={v => setFilterClass(v === "all" ? "" : v)}>
          <SelectTrigger className="w-36"><SelectValue placeholder="All Classes" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {CLASS_LEVELS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Week Summary */}
      <Card className="p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Total Lessons</p>
            <p className="text-2xl font-bold text-foreground">{loading ? "—" : weekPlans.length}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Hours</p>
            <p className="text-2xl font-bold text-foreground">
              {loading ? "—" : (weekPlans.reduce((acc, p) => acc + p.duration_minutes, 0) / 60).toFixed(1)}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Subjects</p>
            <p className="text-2xl font-bold text-foreground">{loading ? "—" : subjects.length}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Approved</p>
            <p className="text-2xl font-bold text-foreground">
              {loading ? "—" : weekPlans.filter(p => p.status === "approved").length}
            </p>
          </div>
        </div>
      </Card>

      {/* Lesson Cards */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      ) : weekPlans.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-3">No lesson plans for Week {selectedWeek} of {filterTerm}.</p>
          <Link to={`/academic/lesson-planning/lesson-plans?week=${selectedWeek}&term=${encodeURIComponent(filterTerm)}`}>
            <Button variant="outline" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Create Plan for Week {selectedWeek}
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {weekPlans.map(plan => (
            <Card key={plan.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setViewingPlan(plan)}>
              <div className="flex items-start justify-between mb-2">
                <Badge variant="secondary" className="text-xs">{plan.subject}</Badge>
                <Badge className={statusColors[plan.status] + " text-xs"}>{plan.status}</Badge>
              </div>
              <h4 className="font-semibold text-foreground text-sm mb-1">{plan.title}</h4>
              <p className="text-xs text-muted-foreground mb-2">{plan.topic}</p>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>{plan.class_level}</span>
                <span>{plan.duration_minutes} min</span>
              </div>
              {plan.lesson_date && (
                <p className="text-xs text-muted-foreground mt-1">{new Date(plan.lesson_date).toLocaleDateString()}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">By {plan.created_by_name}</p>
            </Card>
          ))}
        </div>
      )}

      {/* Week Navigation */}
      <Card className="p-4">
        <p className="text-sm text-muted-foreground mb-2">Jump to Week</p>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 13 }, (_, i) => i + 1).map(week => (
            <Button
              key={week}
              variant={selectedWeek === week ? "default" : "outline"}
              size="sm"
              className="w-10"
              onClick={() => setSelectedWeek(week)}
            >
              {week}
            </Button>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default WeeklyPlanner;
