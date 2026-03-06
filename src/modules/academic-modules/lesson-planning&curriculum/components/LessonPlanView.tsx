import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Printer, Download } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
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

function exportPDF(plan: LessonPlan) {
  const doc = new jsPDF();
  let y = 15;

  // Title
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("LESSON NOTE", 105, y, { align: "center" });
  y += 10;

  // Info grid
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const info = [
    ["Subject", plan.subject, "Class", plan.class_level],
    ["Term", plan.term, "Week", String(plan.week_number)],
    ["Topic", plan.topic, "Duration", `${plan.duration_minutes} mins`],
    ["Sub-topic", plan.sub_topic || "—", "Date", plan.lesson_date ? new Date(plan.lesson_date).toLocaleDateString() : new Date(plan.created_at).toLocaleDateString()],
    ["Teacher", plan.created_by_name, "Status", plan.status.toUpperCase()],
  ];
  autoTable(doc, {
    startY: y,
    body: info,
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 3 },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 30 }, 2: { fontStyle: "bold", cellWidth: 30 } },
  });
  y = (doc as any).lastAutoTable.finalY + 8;

  // Objectives
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("BEHAVIOURAL OBJECTIVES", 14, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("At the end of the lesson, students should be able to:", 14, y);
  y += 5;
  plan.objectives.filter(Boolean).forEach((obj, i) => {
    doc.text(`${i + 1}. ${obj}`, 18, y);
    y += 5;
  });
  y += 3;

  // Previous Knowledge
  if (plan.previous_knowledge) {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("PREVIOUS KNOWLEDGE / ENTRY BEHAVIOUR", 14, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(plan.previous_knowledge, 180);
    doc.text(lines, 14, y);
    y += lines.length * 5 + 3;
  }

  // Teaching Aids
  if (plan.teaching_aids) {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("INSTRUCTIONAL MATERIALS", 14, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(plan.teaching_aids, 14, y);
    y += 8;
  }

  // Teaching Methods
  if (plan.teaching_methods.filter(Boolean).length) {
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("TEACHING METHODS", 14, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(plan.teaching_methods.filter(Boolean).join(", "), 14, y);
    y += 8;
  }

  // Presentation Steps
  if (plan.presentation_steps.length > 0) {
    // Check if we need a new page
    if (y > 220) { doc.addPage(); y = 15; }
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("PRESENTATION", 14, y);
    y += 3;
    autoTable(doc, {
      startY: y,
      head: [["Step", "Teacher's Activities", "Learner's Activities", "Duration"]],
      body: plan.presentation_steps.map(s => [s.title, s.teacher_activity, s.learner_activity, `${s.duration} min`]),
      theme: "grid",
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [41, 128, 185] },
      columnStyles: { 0: { cellWidth: 35 }, 3: { cellWidth: 20 } },
    });
    y = (doc as any).lastAutoTable.finalY + 8;
  }

  // Evaluation
  if (plan.evaluation) {
    if (y > 250) { doc.addPage(); y = 15; }
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("EVALUATION", 14, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(plan.evaluation, 180);
    doc.text(lines, 14, y);
    y += lines.length * 5 + 5;
  }

  // Assignment
  if (plan.assignment) {
    if (y > 260) { doc.addPage(); y = 15; }
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("ASSIGNMENT / HOMEWORK", 14, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(plan.assignment, 180);
    doc.text(lines, 14, y);
    y += lines.length * 5 + 5;
  }

  // Conclusion
  if (plan.conclusion) {
    if (y > 260) { doc.addPage(); y = 15; }
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("CONCLUSION", 14, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(plan.conclusion, 180);
    doc.text(lines, 14, y);
  }

  doc.save(`${plan.title.replace(/[^a-zA-Z0-9]/g, "_")}_lesson_note.pdf`);
}

export function LessonPlanView({ plan, onBack }: LessonPlanViewProps) {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Lesson Plans
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4 mr-2" /> Print
          </Button>
          <Button variant="outline" size="sm" onClick={() => exportPDF(plan)}>
            <Download className="h-4 w-4 mr-2" /> Download PDF
          </Button>
        </div>
      </div>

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
          <div><span className="text-muted-foreground">Date:</span> <span className="font-medium">{plan.lesson_date ? new Date(plan.lesson_date).toLocaleDateString() : new Date(plan.created_at).toLocaleDateString()}</span></div>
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
