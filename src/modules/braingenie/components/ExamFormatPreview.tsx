import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, ArrowLeft } from "lucide-react";
import type { Question, ExamBoard } from "../types";
import { EXAM_BOARD_CONFIG } from "../types";

interface Props {
  questions: Question[];
  examBoard: ExamBoard;
  subject: string;
  classLevel: string;
  bankTitle: string;
  onBack: () => void;
  onExportPDF: () => void;
}

const optionLabels = ["A", "B", "C", "D", "E"] as const;

export default function ExamFormatPreview({ questions, examBoard, subject, classLevel, bankTitle, onBack, onExportPDF }: Props) {
  const config = EXAM_BOARD_CONFIG[examBoard];

  const grouped: Record<string, Question[]> = {};
  questions.forEach((q) => {
    const s = q.section || "A";
    if (!grouped[s]) grouped[s] = [];
    grouped[s].push(q);
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <CardTitle>{bankTitle}</CardTitle>
              <p className="text-sm text-muted-foreground">{config.label} • {subject} • {classLevel}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={onExportPDF}>
            <Download className="mr-2 h-4 w-4" />Export PDF
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Exam header simulation */}
        <div className="border-2 border-foreground/20 rounded-lg p-6 text-center space-y-1 bg-muted/30">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{config.label}</p>
          <h2 className="text-xl font-bold">{subject.toUpperCase()}</h2>
          <p className="text-sm">{classLevel}</p>
          {examBoard === "jamb" && <p className="text-xs text-muted-foreground">Time Allowed: 60 Minutes</p>}
          {examBoard === "waec" && <p className="text-xs text-muted-foreground">Time Allowed: 2 Hours 30 Minutes</p>}
          {examBoard === "neco" && <p className="text-xs text-muted-foreground">Time Allowed: 2 Hours</p>}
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
                </div>
              ))}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
