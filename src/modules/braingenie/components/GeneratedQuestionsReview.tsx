import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Brain, Save, Download, FileText, Pencil, Trash2, Check, X } from "lucide-react";
import { EXAM_BOARD_CONFIG, type ExamBoard, type GeneratedQuestionRaw, type Section, type CognitiveLevel } from "../types";

interface Props {
  questions: GeneratedQuestionRaw[];
  examBoard: ExamBoard;
  subject: string;
  classLevel: string;
  onSave: () => void;
  onExportPDF: (includeAnswers: boolean) => void;
  isSaving: boolean;
  onUpdateQuestions?: (questions: GeneratedQuestionRaw[]) => void;
}

const cognitiveBadge: Record<string, string> = {
  knowledge: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  comprehension: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  application: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  analysis: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const optionLabels = ["A", "B", "C", "D", "E"] as const;

export default function GeneratedQuestionsReview({ questions, examBoard, subject, classLevel, onSave, onExportPDF, isSaving, onUpdateQuestions }: Props) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editData, setEditData] = useState<GeneratedQuestionRaw | null>(null);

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

  const grouped: Record<Section, GeneratedQuestionRaw[]> = { A: [], B: [], C: [] };
  questions.forEach((q) => {
    const s = (q.section || "A") as Section;
    if (!grouped[s]) grouped[s] = [];
    grouped[s].push(q);
  });

  const sectionOrder: Section[] = config.sections.map((s) => s.section);

  const startEdit = (globalIdx: number) => {
    setEditingIndex(globalIdx);
    setEditData({ ...questions[globalIdx] });
  };

  const saveEdit = () => {
    if (editingIndex === null || !editData || !onUpdateQuestions) return;
    const updated = [...questions];
    updated[editingIndex] = editData;
    onUpdateQuestions(updated);
    setEditingIndex(null);
    setEditData(null);
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditData(null);
  };

  const deleteQuestion = (globalIdx: number) => {
    if (!onUpdateQuestions) return;
    const updated = questions.filter((_, i) => i !== globalIdx);
    // Renumber
    updated.forEach((q, i) => { q.question_number = i + 1; });
    onUpdateQuestions(updated);
  };

  // Get global index from section + local index
  const getGlobalIndex = (q: GeneratedQuestionRaw) => questions.indexOf(q);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <CardTitle>Generated Questions — {config.label}</CardTitle>
            <CardDescription>{subject} • {classLevel} • {questions.length} questions</CardDescription>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" size="sm" onClick={() => onExportPDF(false)}>
              <FileText className="mr-2 h-4 w-4" />Student Paper
            </Button>
            <Button variant="outline" size="sm" onClick={() => onExportPDF(true)}>
              <Download className="mr-2 h-4 w-4" />Marking Scheme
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
              </div>

              {sectionQuestions.map((q) => {
                const globalIdx = getGlobalIndex(q);
                const isEditing = editingIndex === globalIdx;

                if (isEditing && editData) {
                  return (
                    <Card key={`${sec}-${globalIdx}`} className="border-l-4 border-l-amber-500">
                      <CardContent className="pt-4 space-y-3">
                        <div className="flex justify-between">
                          <span className="font-bold">Editing Q{editData.question_number}</span>
                          <div className="flex gap-1">
                            <Button size="sm" variant="ghost" onClick={saveEdit}><Check className="h-4 w-4 text-green-600" /></Button>
                            <Button size="sm" variant="ghost" onClick={cancelEdit}><X className="h-4 w-4 text-destructive" /></Button>
                          </div>
                        </div>
                        <Textarea value={editData.question_text} onChange={e => setEditData({ ...editData, question_text: e.target.value })} rows={3} />
                        {editData.question_type === "objective" && (
                          <div className="grid grid-cols-1 gap-2 pl-4">
                            {(["option_a", "option_b", "option_c", "option_d", "option_e"] as const).map((key, i) => (
                              <div key={key} className="flex items-center gap-2">
                                <span className="font-bold text-sm w-6">{optionLabels[i]}.</span>
                                <Input value={editData[key] || ""} onChange={e => setEditData({ ...editData, [key]: e.target.value })} className="flex-1" />
                              </div>
                            ))}
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">Correct:</span>
                              <Select value={editData.correct_answer || ""} onValueChange={v => setEditData({ ...editData, correct_answer: v })}>
                                <SelectTrigger className="w-20"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {optionLabels.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        )}
                        {(editData.question_type === "theory" || editData.question_type === "essay") && (
                          <div className="space-y-2">
                            <span className="text-xs font-semibold">Model Answer:</span>
                            <Textarea value={editData.model_answer || ""} onChange={e => setEditData({ ...editData, model_answer: e.target.value })} rows={3} />
                          </div>
                        )}
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <span className="text-xs">Marks:</span>
                            <Input type="number" min={1} value={editData.marks} onChange={e => setEditData({ ...editData, marks: parseInt(e.target.value) || 1 })} className="w-16 h-8" />
                          </div>
                          <Select value={editData.cognitive_level} onValueChange={v => setEditData({ ...editData, cognitive_level: v as CognitiveLevel })}>
                            <SelectTrigger className="w-[130px] h-8"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {(["knowledge", "comprehension", "application", "analysis"] as const).map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      </CardContent>
                    </Card>
                  );
                }

                return (
                  <Card key={`${sec}-${globalIdx}`} className="border-l-4 border-l-primary group">
                    <CardContent className="pt-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="font-bold">Q{q.question_number}</span>
                            <Badge variant="outline" className={cognitiveBadge[q.cognitive_level] || ""}>{q.cognitive_level}</Badge>
                            <Badge variant="secondary">{q.question_type}</Badge>
                            <Badge variant="outline">{q.marks} mark{q.marks !== 1 ? "s" : ""}</Badge>
                          </div>

                          {q.passage_text && (
                            <div className="mb-3 p-3 bg-muted/50 rounded border italic text-sm">
                              <p className="font-semibold text-xs mb-1 not-italic">Comprehension Passage:</p>
                              {q.passage_text}
                            </div>
                          )}

                          <p className="font-medium">{q.question_text}</p>
                        </div>
                        {onUpdateQuestions && (
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button size="sm" variant="ghost" onClick={() => startEdit(globalIdx)}><Pencil className="h-3.5 w-3.5" /></Button>
                            <Button size="sm" variant="ghost" onClick={() => deleteQuestion(globalIdx)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                          </div>
                        )}
                      </div>

                      {q.question_type === "objective" && (
                        <div className="space-y-2 pl-6">
                          {[q.option_a, q.option_b, q.option_c, q.option_d, q.option_e].map((opt, i) => {
                            if (!opt) return null;
                            const isCorrect = q.correct_answer?.toUpperCase() === optionLabels[i];
                            return (
                              <div key={i} className={`p-2 rounded text-sm flex items-start gap-2 ${isCorrect ? "bg-green-50 border border-green-200 dark:bg-green-900/30 dark:border-green-700" : "bg-muted"}`}>
                                <span className="font-bold min-w-[20px]">{optionLabels[i]}.</span>
                                <span>{opt}</span>
                                {isCorrect && <Badge className="ml-auto bg-green-600 text-xs">✓</Badge>}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {q.sub_questions && q.sub_questions.length > 0 && (
                        <div className="pl-6 space-y-2">
                          {q.sub_questions.map((sq, i) => (
                            <div key={i} className="p-2 bg-muted/50 rounded border-l-2 border-l-primary/30">
                              <p className="text-sm"><span className="font-bold">({sq.label})</span> {sq.text} <span className="text-xs text-muted-foreground">[{sq.marks} mk{sq.marks !== 1 ? "s" : ""}]</span></p>
                            </div>
                          ))}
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
                );
              })}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
