import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Save, Download } from "lucide-react";
import { EXAM_BOARD_CONFIG, type ExamBoard, type GeneratedQuestionRaw, type Section } from "../types";

interface Props {
  questions: GeneratedQuestionRaw[];
  examBoard: ExamBoard;
  subject: string;
  classLevel: string;
  onSave: () => void;
  onExportPDF: () => void;
  isSaving: boolean;
}

const cognitiveBadge: Record<string, string> = {
  knowledge: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  comprehension: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  application: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  analysis: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const optionLabels = ["A", "B", "C", "D", "E"] as const;

export default function GeneratedQuestionsReview({ questions, examBoard, subject, classLevel, onSave, onExportPDF, isSaving }: Props) {
  if (questions.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          <Brain className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>No questions generated yet. Upload a document and generate questions.</p>
        </CardContent>
      </Card>
    );
  }

  const config = EXAM_BOARD_CONFIG[examBoard];

  // Group by section
  const grouped: Record<Section, GeneratedQuestionRaw[]> = { A: [], B: [], C: [] };
  questions.forEach((q) => {
    const s = (q.section || "A") as Section;
    if (!grouped[s]) grouped[s] = [];
    grouped[s].push(q);
  });

  const sectionOrder: Section[] = config.sections.map((s) => s.section);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Generated Questions — {config.label}</CardTitle>
            <CardDescription>{subject} • {classLevel} • {questions.length} questions</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onExportPDF}>
              <Download className="mr-2 h-4 w-4" />Export PDF
            </Button>
            <Button size="sm" onClick={onSave} disabled={isSaving}>
              <Save className="mr-2 h-4 w-4" />{isSaving ? "Saving..." : "Save to Library"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {sectionOrder.map((sec) => {
          const sectionQuestions = grouped[sec];
          if (!sectionQuestions || sectionQuestions.length === 0) return null;
          const sectionConfig = config.sections.find((s) => s.section === sec);

          return (
            <div key={sec} className="space-y-4">
              <div className="border-b pb-2">
                <h3 className="font-bold text-lg">{sectionConfig?.label || `Section ${sec}`}</h3>
                {sec === "A" && examBoard !== "custom" && (
                  <p className="text-xs text-muted-foreground">Answer ALL questions. Each question has options A–E.</p>
                )}
                {sec === "B" && (
                  <p className="text-xs text-muted-foreground">Answer the required number of questions. Show all working.</p>
                )}
                {sec === "C" && (
                  <p className="text-xs text-muted-foreground">Write a detailed essay on the topic.</p>
                )}
              </div>

              {sectionQuestions.map((q, idx) => (
                <Card key={`${sec}-${idx}`} className="border-l-4 border-l-primary">
                  <CardContent className="pt-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className="font-bold">Q{q.question_number}</span>
                          <Badge variant="outline" className={cognitiveBadge[q.cognitive_level] || ""}>
                            {q.cognitive_level}
                          </Badge>
                          <Badge variant="secondary">{q.question_type}</Badge>
                          <Badge variant="outline">{q.marks} mark{q.marks !== 1 ? "s" : ""}</Badge>
                        </div>
                        <p className="font-medium">{q.question_text}</p>
                      </div>
                    </div>

                    {q.question_type === "objective" && (
                      <div className="space-y-2 pl-6">
                        {[q.option_a, q.option_b, q.option_c, q.option_d, q.option_e].map((opt, i) => {
                          if (!opt) return null;
                          const isCorrect = q.correct_answer?.toUpperCase() === optionLabels[i];
                          return (
                            <div key={i} className={`p-2 rounded text-sm flex items-start gap-2 ${
                              isCorrect ? "bg-green-50 border border-green-200 dark:bg-green-900/30 dark:border-green-700" : "bg-muted"
                            }`}>
                              <span className="font-bold min-w-[20px]">{optionLabels[i]}.</span>
                              <span>{opt}</span>
                              {isCorrect && <Badge className="ml-auto bg-green-600 text-xs">✓</Badge>}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {(q.question_type === "theory" || q.question_type === "essay") && q.model_answer && (
                      <div className="pl-6 mt-2 p-3 bg-muted/50 rounded border border-dashed">
                        <p className="text-xs font-semibold text-muted-foreground mb-1">Model Answer:</p>
                        <p className="text-sm whitespace-pre-wrap">{q.model_answer}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
