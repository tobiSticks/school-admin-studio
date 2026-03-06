import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import type { LessonPlan } from "../hooks/useLessonPlans";

interface LessonPlanViewProps {
  plan: LessonPlan;
  onBack: () => void;
}

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  submitted: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  approved: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

export function LessonPlanView({ plan, onBack }: LessonPlanViewProps) {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Button variant="ghost" onClick={onBack} className="mb-2">
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Lesson Plans
      </Button>

      {/* Header */}
      <Card className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{plan.title}</h2>
            <p className="text-muted-foreground mt-1">By {plan.created_by_name}</p>
          </div>
          <Badge className={statusColors[plan.status]}>{plan.status.charAt(0).toUpperCase() + plan.status.slice(1)}</Badge>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div><span className="text-muted-foreground">Subject:</span> <span className="font-medium">{plan.subject}</span></div>
          <div><span className="text-muted-foreground">Class:</span> <span className="font-medium">{plan.class_level}</span></div>
          <div><span className="text-muted-foreground">Term:</span> <span className="font-medium">{plan.term}</span></div>
          <div><span className="text-muted-foreground">Week:</span> <span className="font-medium">{plan.week_number}</span></div>
          <div><span className="text-muted-foreground">Topic:</span> <span className="font-medium">{plan.topic}</span></div>
          <div><span className="text-muted-foreground">Sub-topic:</span> <span className="font-medium">{plan.sub_topic}</span></div>
          <div><span className="text-muted-foreground">Duration:</span> <span className="font-medium">{plan.duration_minutes} mins</span></div>
          <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{new Date(plan.created_at).toLocaleDateString()}</span></div>
        </div>

        {plan.rejection_reason && (
          <div className="mt-4 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
            <p className="text-sm font-medium text-destructive">Rejection Reason:</p>
            <p className="text-sm text-destructive/80">{plan.rejection_reason}</p>
            {plan.approved_by_name && <p className="text-xs text-muted-foreground mt-1">— {plan.approved_by_name}</p>}
          </div>
        )}
      </Card>

      {/* Behavioural Objectives */}
      <Card className="p-6">
        <h3 className="font-semibold text-foreground mb-3">Behavioural Objectives</h3>
        <p className="text-sm text-muted-foreground mb-2">At the end of the lesson, students should be able to:</p>
        <ol className="list-decimal list-inside space-y-1">
          {plan.objectives.map((obj, i) => <li key={i} className="text-sm">{obj}</li>)}
        </ol>
      </Card>

      {/* Entry Behaviour & Resources */}
      <Card className="p-6 space-y-4">
        {plan.previous_knowledge && (
          <div>
            <h3 className="font-semibold text-foreground mb-1">Previous Knowledge / Entry Behaviour</h3>
            <p className="text-sm text-muted-foreground">{plan.previous_knowledge}</p>
          </div>
        )}
        {plan.teaching_aids && (
          <div>
            <h3 className="font-semibold text-foreground mb-1">Instructional Materials</h3>
            <p className="text-sm text-muted-foreground">{plan.teaching_aids}</p>
          </div>
        )}
        {plan.teaching_methods.length > 0 && plan.teaching_methods[0] && (
          <div>
            <h3 className="font-semibold text-foreground mb-1">Teaching Methods</h3>
            <div className="flex flex-wrap gap-2">
              {plan.teaching_methods.filter(Boolean).map((m, i) => <Badge key={i} variant="secondary">{m}</Badge>)}
            </div>
          </div>
        )}
      </Card>

      {/* Presentation Steps */}
      {plan.presentation_steps.length > 0 && (
        <Card className="p-6">
          <h3 className="font-semibold text-foreground mb-4">Presentation</h3>
          <div className="space-y-4">
            {plan.presentation_steps.map((step, i) => (
              <div key={i} className="border rounded-lg overflow-hidden">
                <div className="bg-muted px-4 py-2 flex items-center justify-between">
                  <span className="font-medium text-sm">{step.title}</span>
                  <span className="text-xs text-muted-foreground">{step.duration} min</span>
                </div>
                <div className="grid grid-cols-2 divide-x">
                  <div className="p-4">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Teacher's Activities</p>
                    <p className="text-sm whitespace-pre-wrap">{step.teacher_activity}</p>
                  </div>
                  <div className="p-4">
                    <p className="text-xs font-medium text-muted-foreground mb-1">Learner's Activities</p>
                    <p className="text-sm whitespace-pre-wrap">{step.learner_activity}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Evaluation & Wrap-up */}
      <Card className="p-6 space-y-4">
        {plan.evaluation && (
          <div>
            <h3 className="font-semibold text-foreground mb-1">Evaluation</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{plan.evaluation}</p>
          </div>
        )}
        {plan.assignment && (
          <div>
            <h3 className="font-semibold text-foreground mb-1">Assignment / Homework</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{plan.assignment}</p>
          </div>
        )}
        {plan.conclusion && (
          <div>
            <h3 className="font-semibold text-foreground mb-1">Conclusion</h3>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{plan.conclusion}</p>
          </div>
        )}
      </Card>

      {plan.approved_by_name && plan.status === "approved" && (
        <Card className="p-4">
          <p className="text-sm text-muted-foreground">
            Approved by <span className="font-medium text-foreground">{plan.approved_by_name}</span> on {plan.approved_at ? new Date(plan.approved_at).toLocaleDateString() : ""}
          </p>
        </Card>
      )}
    </div>
  );
}
