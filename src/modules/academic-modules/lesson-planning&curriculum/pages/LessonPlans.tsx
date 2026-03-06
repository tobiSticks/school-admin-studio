import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Eye, Edit, Trash2, CheckCircle, ArrowLeft, Copy, User } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Link, useSearchParams } from "react-router-dom";
import { useLessonPlans, CLASS_LEVELS, TERMS, NIGERIAN_SUBJECTS } from "../hooks/useLessonPlans";
import { LessonPlanForm } from "../components/LessonPlanForm";
import { LessonPlanView } from "../components/LessonPlanView";
import { ApprovalDialog } from "../components/ApprovalDialog";
import { useTenantAuth } from "@/modules/tenant/contexts/TenantAuthContext";
import type { LessonPlan } from "../hooks/useLessonPlans";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  submitted: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const LessonPlans = () => {
  const { plans, loading, createPlan, updatePlan, deletePlan, duplicatePlan, approvePlan, rejectPlan } = useLessonPlans();
  const { schoolAssignment, user } = useTenantAuth();
  const isAdmin = schoolAssignment?.is_admin;
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchTerm, setSearchTerm] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [filterTerm, setFilterTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [myPlansOnly, setMyPlansOnly] = useState(false);

  const [mode, setMode] = useState<"list" | "create" | "edit" | "view">(
    searchParams.get("action") === "create" ? "create" : "list"
  );
  const [selectedPlan, setSelectedPlan] = useState<LessonPlan | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [approvalPlan, setApprovalPlan] = useState<LessonPlan | null>(null);

  // Clear action param when leaving create mode
  useEffect(() => {
    if (mode !== "create" && searchParams.get("action") === "create") {
      searchParams.delete("action");
      setSearchParams(searchParams, { replace: true });
    }
  }, [mode]);

  const filtered = plans.filter(p => {
    const matchesSearch = !searchTerm || p.title.toLowerCase().includes(searchTerm.toLowerCase()) || p.topic.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = !filterSubject || p.subject === filterSubject;
    const matchesClass = !filterClass || p.class_level === filterClass;
    const matchesTerm = !filterTerm || p.term === filterTerm;
    const matchesStatus = !filterStatus || p.status === filterStatus;
    const matchesMine = !myPlansOnly || p.created_by === user?.id;
    return matchesSearch && matchesSubject && matchesClass && matchesTerm && matchesStatus && matchesMine;
  });

  if (mode === "create") {
    return (
      <div>
        <Breadcrumb current="Create Lesson Plan" />
        <LessonPlanForm onSubmit={createPlan} onCancel={() => setMode("list")} />
      </div>
    );
  }

  if (mode === "edit" && selectedPlan) {
    return (
      <div>
        <Breadcrumb current="Edit Lesson Plan" />
        <LessonPlanForm
          initialData={selectedPlan}
          isEditing
          rejectionReason={selectedPlan.status === "rejected" ? selectedPlan.rejection_reason : null}
          rejectedByName={selectedPlan.status === "rejected" ? selectedPlan.approved_by_name : null}
          onSubmit={async (data, submit) => {
            return await updatePlan(selectedPlan.id, { ...data, status: submit ? "submitted" : "draft" });
          }}
          onCancel={() => { setMode("list"); setSelectedPlan(null); }}
        />
      </div>
    );
  }

  if (mode === "view" && selectedPlan) {
    return <LessonPlanView plan={selectedPlan} onBack={() => { setMode("list"); setSelectedPlan(null); }} />;
  }

  return (
    <div className="space-y-4">
      {/* Back + Breadcrumb */}
      <Breadcrumb current="Lesson Plans" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search lesson plans..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10" />
        </div>
        <div className="flex gap-2">
          <Button
            variant={myPlansOnly ? "default" : "outline"}
            size="sm"
            onClick={() => setMyPlansOnly(!myPlansOnly)}
            className="gap-1.5"
          >
            <User className="h-4 w-4" />
            {myPlansOnly ? "My Plans" : "All Plans"}
          </Button>
          <Button onClick={() => setMode("create")}>
            <Plus className="h-4 w-4 mr-2" /> Create Lesson Plan
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <Select value={filterSubject} onValueChange={v => setFilterSubject(v === "all" ? "" : v)}>
          <SelectTrigger className="w-40"><SelectValue placeholder="All Subjects" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {NIGERIAN_SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterClass} onValueChange={v => setFilterClass(v === "all" ? "" : v)}>
          <SelectTrigger className="w-36"><SelectValue placeholder="All Classes" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {CLASS_LEVELS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterTerm} onValueChange={v => setFilterTerm(v === "all" ? "" : v)}>
          <SelectTrigger className="w-32"><SelectValue placeholder="All Terms" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Terms</SelectItem>
            {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={v => setFilterStatus(v === "all" ? "" : v)}>
          <SelectTrigger className="w-32"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="submitted">Submitted</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Plans List */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading lesson plans...</div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <BookOpenIcon className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No lesson plans found. Create your first Nigerian-standard lesson note!</p>
        </Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map(plan => (
            <Card key={plan.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => { setSelectedPlan(plan); setMode("view"); }}>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-semibold text-foreground text-sm">{plan.title}</h3>
                    <Badge className={statusColors[plan.status] + " text-xs"}>{plan.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{plan.topic}{plan.sub_topic ? ` — ${plan.sub_topic}` : ""}</p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-xs text-muted-foreground">
                    <span>{plan.subject}</span>
                    <span>{plan.class_level}</span>
                    <span>{plan.term}, Week {plan.week_number}</span>
                    <span>{plan.duration_minutes} min</span>
                    {plan.lesson_date && <span>{new Date(plan.lesson_date).toLocaleDateString()}</span>}
                    <span>By {plan.created_by_name}</span>
                  </div>
                  {plan.status === "rejected" && plan.rejection_reason && (
                    <div className="mt-2 p-2 rounded bg-destructive/10 border border-destructive/20">
                      <p className="text-xs text-destructive font-medium">Rejection reason: {plan.rejection_reason}</p>
                      {plan.approved_by_name && <p className="text-xs text-destructive/70">Reviewed by {plan.approved_by_name}</p>}
                    </div>
                  )}
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  {isAdmin && plan.status === "submitted" && (
                    <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setApprovalPlan(plan)} title="Review">
                      <CheckCircle className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setSelectedPlan(plan); setMode("view"); }} title="View">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => duplicatePlan(plan)} title="Duplicate">
                    <Copy className="h-4 w-4" />
                  </Button>
                  {(plan.status === "draft" || plan.status === "rejected") && (
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setSelectedPlan(plan); setMode("edit"); }} title="Edit">
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                  {plan.status === "draft" && (
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(plan.id)} title="Delete">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lesson Plan?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleteId) deletePlan(deleteId); setDeleteId(null); }}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Approval Dialog */}
      {approvalPlan && (
        <ApprovalDialog
          open={!!approvalPlan}
          onClose={() => setApprovalPlan(null)}
          onApprove={() => approvePlan(approvalPlan.id)}
          onReject={(reason) => rejectPlan(approvalPlan.id, reason)}
          planTitle={approvalPlan.title}
        />
      )}
    </div>
  );
};

function Breadcrumb({ current }: { current: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <Link to="/academic/lesson-planning">
        <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Lesson Planning
        </Button>
      </Link>
      <span className="text-muted-foreground">/</span>
      <span className="text-sm font-medium text-foreground">{current}</span>
    </div>
  );
}

function BookOpenIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

export default LessonPlans;
