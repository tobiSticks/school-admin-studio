import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, ArrowLeft, FileText } from "lucide-react";
import type { Question, ExamBoard, QuestionBank } from "../types";
import { EXAM_BOARD_CONFIG, EXAM_TYPES } from "../types";

interface Props {
  questions: Question[];
  examBoard: ExamBoard;
  subject: string;
  classLevel: string;
  bankTitle: string;
  onBack: () => void;
  onExportPDF: (includeAnswers: boolean) => void;
  bank?: QuestionBank;
}

const optionLabels = ["A", "B", "C", "D", "E"] as const;

export default function ExamFormatPreview({ questions, examBoard, subject, classLevel, bankTitle, onBack, onExportPDF, bank }: Props) {
  const config = EXAM_BOARD_CONFIG[examBoard];
  const examTypeLabel = bank?.exam_type ? EXAM_TYPES.find(t => t.value === bank.exam_type)?.label || "" : "";

  const grouped: Record<string, Question[]> = {};
  questions.forEach((q) => {
    const s = q.section || "A";
    if (!grouped[s]) grouped[s] = [];
    grouped[s].push(q);
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <CardTitle>{bankTitle}</CardTitle>
              <p className="text-sm text-muted-foreground">{config.label} • {subject} • {classLevel}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onExportPDF(false)}>
              <FileText className="mr-2 h-4 w-4" />Student Paper
            </Button>
            <Button variant="outline" size="sm" onClick={() => onExportPDF(true)}>
              <Download className="mr-2 h-4 w-4" />Marking Scheme
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Exam header simulation */}
        <div className="border-2 border-foreground/20 rounded-lg p-6 text-center space-y-1 bg-muted/30">
          {bank?.school_name && (
            <p className="text-sm font-bold uppercase tracking-wider">{bank.school_name}</p>
          )}
          {examTypeLabel && (
            <p className="text-xs font-semibold text-muted-foreground uppercase">{examTypeLabel}</p>
          )}
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{config.label}</p>
          <h2 className="text-xl font-bold">{subject.toUpperCase()}</h2>
          <p className="text-sm">{classLevel}</p>
          {bank?.time_allowed ? (
            <p className="text-xs text-muted-foreground">Time Allowed: {bank.time_allowed}</p>
          ) : (
            <>
              {examBoard === "jamb" && <p className="text-xs text-muted-foreground">Time Allowed: 60 Minutes</p>}
              {examBoard === "waec" && <p className="text-xs text-muted-foreground">Time Allowed: 2 Hours 30 Minutes</p>}
              {examBoard === "neco" && <p className="text-xs text-muted-foreground">Time Allowed: 2 Hours</p>}
            </>
          )}
          {bank?.instructions && (
            <p className="text-xs text-muted-foreground mt-2 italic">{bank.instructions}</p>
          )}
        </div>

        {config.sections.map(({ section, label }) => {
          const sectionQs = grouped[section];
          if (!sectionQs || sectionQs.length === 0) return null;

          return (
            <div key={section} className="space-y-4">
              <div className="border-b-2 pb-2">
                <h3 className="font-bold text-lg">{label}</h3>
              </div>

              {sectionQs.map((q) => (
                <div key={q.id} className="space-y-2 pb-4 border-b last:border-b-0">
                  {q.passage_text && (
                    <div className="p-4 bg-muted/30 rounded border italic text-sm mb-3">
                      <p className="font-semibold text-xs mb-2 not-italic">Read the passage below and answer the questions that follow:</p>
                      {q.passage_text}
                    </div>
                  )}

                  <div className="flex items-start gap-2">
                    <span className="font-bold min-w-[28px]">{q.question_number}.</span>
                    <p>{q.question_text}</p>
                    <Badge variant="outline" className="ml-auto text-xs shrink-0">{q.marks}mk{q.marks !== 1 ? "s" : ""}</Badge>
                  </div>

                  {q.question_type === "objective" && (
                    <div className="pl-8 space-y-1">
                      {[q.option_a, q.option_b, q.option_c, q.option_d, q.option_e].map((opt, i) => {
                        if (!opt) return null;
                        return (
                          <p key={i} className="text-sm">
                            <span className="font-medium mr-2">({optionLabels[i]})</span>{opt}
                          </p>
                        );
                      })}
                    </div>
                  )}

                  {q.sub_questions && (q.sub_questions as any[]).length > 0 && (
                    <div className="pl-8 space-y-1">
                      {(q.sub_questions as any[]).map((sq: any, i: number) => (
                        <p key={i} className="text-sm">
                          <span className="font-medium mr-2">({sq.label})</span>{sq.text} <span className="text-xs text-muted-foreground">[{sq.marks} mk{sq.marks !== 1 ? "s" : ""}]</span>
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
