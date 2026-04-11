import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Save, Trash2 } from "lucide-react";
import { EXAM_BOARD_CONFIG, EXAM_TYPES, NIGERIAN_SUBJECTS, CLASS_LEVELS, type ExamBoard, type ExamType, type QuestionType, type CognitiveLevel, type Section, type GeneratedQuestionRaw, type SubQuestion } from "../types";
import ExamBoardSelector from "./ExamBoardSelector";
import type { ExamMeta } from "./QuestionGeneratorForm";

interface Props {
  onComplete: (questions: GeneratedQuestionRaw[], meta: ExamMeta) => void;
}

const emptyQuestion = (): GeneratedQuestionRaw => ({
  question_number: 1,
  question_text: "",
  question_type: "objective",
  option_a: "",
  option_b: "",
  option_c: "",
  option_d: "",
  option_e: "",
  correct_answer: "",
  marks: 1,
  cognitive_level: "knowledge",
  section: "A",
  model_answer: "",
});

export default function ManualQuestionEntry({ onComplete }: Props) {
  const [examBoard, setExamBoard] = useState<ExamBoard>("waec");
  const [subject, setSubject] = useState("");
  const [classLevel, setClassLevel] = useState("");
  const [examType, setExamType] = useState<ExamType>("ca1");
  const [schoolName, setSchoolName] = useState("");
  const [timeAllowed, setTimeAllowed] = useState("");
  const [instructions, setInstructions] = useState("");
  const [term, setTerm] = useState("1st Term");
  const [questions, setQuestions] = useState<GeneratedQuestionRaw[]>([emptyQuestion()]);

  const addQuestion = () => {
    setQuestions(prev => [...prev, { ...emptyQuestion(), question_number: prev.length + 1 }]);
  };

  const removeQuestion = (idx: number) => {
    setQuestions(prev => {
      const updated = prev.filter((_, i) => i !== idx);
      return updated.map((q, i) => ({ ...q, question_number: i + 1 }));
    });
  };

  const updateQuestion = (idx: number, field: string, value: any) => {
    setQuestions(prev => prev.map((q, i) => i === idx ? { ...q, [field]: value } : q));
  };

  const handleSave = () => {
    if (!subject || !classLevel || questions.length === 0) return;
    const validQuestions = questions.filter(q => q.question_text.trim());
    if (validQuestions.length === 0) return;

    onComplete(validQuestions, {
      subject,
      classLevel,
      examBoard,
      fileName: "Manual Entry",
      examType,
      schoolName,
      timeAllowed,
      instructions,
      term,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Manual Question Entry</CardTitle>
        <CardDescription>Type questions directly for CA tests, mid-term, or exams</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Exam Config */}
        <div className="p-4 bg-muted/30 rounded-lg border border-border space-y-4">
          <Label className="text-base font-semibold">Exam Paper Settings</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs">School Name</Label>
              <Input value={schoolName} onChange={e => setSchoolName(e.target.value)} placeholder="e.g., Kings College Lagos" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Exam Type</Label>
              <Select value={examType} onValueChange={v => setExamType(v as ExamType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {EXAM_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Subject</Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                <SelectContent>
                  {NIGERIAN_SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Class Level</Label>
              <Select value={classLevel} onValueChange={setClassLevel}>
                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>
                  {CLASS_LEVELS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Time Allowed</Label>
              <Input value={timeAllowed} onChange={e => setTimeAllowed(e.target.value)} placeholder="e.g., 1 Hour" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Term</Label>
              <Select value={term} onValueChange={setTerm}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1st Term">1st Term</SelectItem>
                  <SelectItem value="2nd Term">2nd Term</SelectItem>
                  <SelectItem value="3rd Term">3rd Term</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Exam Board</Label>
            <ExamBoardSelector value={examBoard} onChange={setExamBoard} />
          </div>
        </div>

        {/* Questions */}
        <div className="space-y-4">
          <Label className="text-base font-semibold">Questions ({questions.length})</Label>

          {questions.map((q, idx) => (
            <Card key={idx} className="border-l-4 border-l-primary/50">
              <CardContent className="pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">Question {q.question_number}</span>
                  <div className="flex items-center gap-2">
                    <Select value={q.question_type} onValueChange={v => updateQuestion(idx, "question_type", v)}>
                      <SelectTrigger className="w-[120px] h-8"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="objective">Objective</SelectItem>
                        <SelectItem value="theory">Theory</SelectItem>
                        <SelectItem value="essay">Essay</SelectItem>
                        <SelectItem value="comprehension">Comprehension</SelectItem>
                        <SelectItem value="fill_in_gap">Fill-in-gap</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={q.section} onValueChange={v => updateQuestion(idx, "section", v)}>
                      <SelectTrigger className="w-[80px] h-8"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A">Sec A</SelectItem>
                        <SelectItem value="B">Sec B</SelectItem>
                        <SelectItem value="C">Sec C</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input type="number" min={1} value={q.marks} onChange={e => updateQuestion(idx, "marks", parseInt(e.target.value) || 1)} className="w-16 h-8" placeholder="Marks" />
                    {questions.length > 1 && (
                      <Button size="sm" variant="ghost" onClick={() => removeQuestion(idx)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                    )}
                  </div>
                </div>

                <Textarea
                  value={q.question_text}
                  onChange={e => updateQuestion(idx, "question_text", e.target.value)}
                  placeholder="Type your question here..."
                  rows={2}
                />

                {q.question_type === "objective" && (
                  <div className="grid grid-cols-1 gap-2 pl-4">
                    {(["option_a", "option_b", "option_c", "option_d", "option_e"] as const).map((key, i) => (
                      <div key={key} className="flex items-center gap-2">
                        <span className="font-bold text-sm w-6">{String.fromCharCode(65 + i)}.</span>
                        <Input value={q[key] || ""} onChange={e => updateQuestion(idx, key, e.target.value)} placeholder={`Option ${String.fromCharCode(65 + i)}`} className="flex-1" />
                      </div>
                    ))}
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Correct Answer:</span>
                      <Select value={q.correct_answer || ""} onValueChange={v => updateQuestion(idx, "correct_answer", v)}>
                        <SelectTrigger className="w-20"><SelectValue placeholder="?" /></SelectTrigger>
                        <SelectContent>
                          {["A", "B", "C", "D", "E"].map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {(q.question_type === "theory" || q.question_type === "essay") && (
                  <Textarea
                    value={q.model_answer || ""}
                    onChange={e => updateQuestion(idx, "model_answer", e.target.value)}
                    placeholder="Model answer (optional)"
                    rows={2}
                  />
                )}
              </CardContent>
            </Card>
          ))}

          <div className="flex gap-3">
            <Button variant="outline" onClick={addQuestion} className="gap-2">
              <Plus className="h-4 w-4" />Add Question
            </Button>
            <Button onClick={handleSave} disabled={!subject || !classLevel || questions.filter(q => q.question_text.trim()).length === 0} className="gap-2">
              <Save className="h-4 w-4" />Done — Go to Review
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
