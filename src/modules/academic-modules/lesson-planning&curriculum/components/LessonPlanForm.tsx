import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Plus, Trash2, Send, Save, CalendarIcon, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  type LessonPlanFormData,
  type PresentationStep,
  CLASS_LEVELS,
  TERMS,
  NIGERIAN_SUBJECTS,
} from "../hooks/useLessonPlans";

interface LessonPlanFormProps {
  initialData?: Partial<LessonPlanFormData>;
  onSubmit: (data: LessonPlanFormData, submit: boolean) => Promise<boolean>;
  onCancel: () => void;
  isEditing?: boolean;
  rejectionReason?: string | null;
  rejectedByName?: string | null;
}

const emptyStep: PresentationStep = { title: "", teacher_activity: "", learner_activity: "", duration: 5 };

export function LessonPlanForm({ initialData, onSubmit, onCancel, isEditing, rejectionReason, rejectedByName }: LessonPlanFormProps) {
  const [form, setForm] = useState<LessonPlanFormData>({
    title: initialData?.title || "",
    subject: initialData?.subject || "",
    class_level: initialData?.class_level || "",
    term: initialData?.term || "1st Term",
    week_number: initialData?.week_number || 1,
    topic: initialData?.topic || "",
    sub_topic: initialData?.sub_topic || "",
    duration_minutes: initialData?.duration_minutes || 40,
    objectives: initialData?.objectives || [""],
    previous_knowledge: initialData?.previous_knowledge || "",
    teaching_aids: initialData?.teaching_aids || "",
    teaching_methods: initialData?.teaching_methods || [""],
    presentation_steps: initialData?.presentation_steps || [
      { title: "Step I: Introduction", teacher_activity: "", learner_activity: "", duration: 5 },
      { title: "Step II: Presentation", teacher_activity: "", learner_activity: "", duration: 20 },
      { title: "Step III: Evaluation", teacher_activity: "", learner_activity: "", duration: 10 },
    ],
    evaluation: initialData?.evaluation || "",
    assignment: initialData?.assignment || "",
    conclusion: initialData?.conclusion || "",
    lesson_date: initialData?.lesson_date || null,
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});

  const updateField = (field: keyof LessonPlanFormData, value: unknown) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: false }));
  };

  const updateArrayItem = (field: "objectives" | "teaching_methods", index: number, value: string) => {
    const arr = [...form[field]];
    arr[index] = value;
    updateField(field, arr);
  };

  const addArrayItem = (field: "objectives" | "teaching_methods") => {
    updateField(field, [...form[field], ""]);
  };

  const removeArrayItem = (field: "objectives" | "teaching_methods", index: number) => {
    updateField(field, form[field].filter((_, i) => i !== index));
  };

  const updateStep = (index: number, key: keyof PresentationStep, value: string | number) => {
    const steps = [...form.presentation_steps];
    steps[index] = { ...steps[index], [key]: value };
    updateField("presentation_steps", steps);
  };

  const addStep = () => {
    updateField("presentation_steps", [
      ...form.presentation_steps,
      { ...emptyStep, title: `Step ${form.presentation_steps.length + 1}` },
    ]);
  };

  const removeStep = (index: number) => {
    updateField("presentation_steps", form.presentation_steps.filter((_, i) => i !== index));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, boolean> = {};
    if (!form.title.trim()) newErrors.title = true;
    if (!form.subject) newErrors.subject = true;
    if (!form.class_level) newErrors.class_level = true;
    if (!form.topic.trim()) newErrors.topic = true;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (submitForApproval: boolean) => {
    if (!validate()) return;
    setSaving(true);
    const success = await onSubmit(form, submitForApproval);
    setSaving(false);
    if (success) onCancel();
  };

  const selectedDate = form.lesson_date ? new Date(form.lesson_date) : undefined;

  return (
    <div className="space-y-6">
      {/* Rejection Reason Banner */}
      {rejectionReason && (
        <div className="flex items-start gap-3 p-4 rounded-lg border border-destructive/30 bg-destructive/5">
          <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-destructive text-sm">This lesson plan was rejected</p>
            <p className="text-sm text-destructive/80 mt-1">{rejectionReason}</p>
            {rejectedByName && <p className="text-xs text-muted-foreground mt-1">Reviewed by {rejectedByName}</p>}
            <p className="text-xs text-muted-foreground mt-1">Please address the feedback and resubmit.</p>
          </div>
        </div>
      )}

      {/* Basic Info */}
      <Card className="p-4 space-y-4">
        <h3 className="font-semibold text-foreground">Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Lesson Title *</Label>
            <Input value={form.title} onChange={e => updateField("title", e.target.value)} className={cn(errors.title && "border-destructive")} />
            {errors.title && <p className="text-xs text-destructive">Title is required</p>}
          </div>
          <div className="space-y-2">
            <Label>Subject *</Label>
            <Select value={form.subject} onValueChange={v => updateField("subject", v)}>
              <SelectTrigger className={cn(errors.subject && "border-destructive")}><SelectValue placeholder="Select subject" /></SelectTrigger>
              <SelectContent>
                {NIGERIAN_SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.subject && <p className="text-xs text-destructive">Subject is required</p>}
          </div>
          <div className="space-y-2">
            <Label>Class Level *</Label>
            <Select value={form.class_level} onValueChange={v => updateField("class_level", v)}>
              <SelectTrigger className={cn(errors.class_level && "border-destructive")}><SelectValue placeholder="Select class" /></SelectTrigger>
              <SelectContent>
                {CLASS_LEVELS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
            {errors.class_level && <p className="text-xs text-destructive">Class is required</p>}
          </div>
          <div className="space-y-2">
            <Label>Term *</Label>
            <Select value={form.term} onValueChange={v => updateField("term", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Week Number (1-13)</Label>
            <Input type="number" min={1} max={13} value={form.week_number} onChange={e => updateField("week_number", parseInt(e.target.value) || 1)} />
          </div>
          <div className="space-y-2">
            <Label>Duration (minutes)</Label>
            <Input type="number" min={5} value={form.duration_minutes} onChange={e => updateField("duration_minutes", parseInt(e.target.value) || 40)} />
          </div>
          <div className="space-y-2">
            <Label>Lesson Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !selectedDate && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => updateField("lesson_date", date ? format(date, "yyyy-MM-dd") : null)}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Topic *</Label>
            <Input value={form.topic} onChange={e => updateField("topic", e.target.value)} className={cn(errors.topic && "border-destructive")} />
            {errors.topic && <p className="text-xs text-destructive">Topic is required</p>}
          </div>
          <div className="space-y-2">
            <Label>Sub-Topic</Label>
            <Input value={form.sub_topic} onChange={e => updateField("sub_topic", e.target.value)} />
          </div>
        </div>
      </Card>

      {/* Behavioural Objectives */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground">Behavioural Objectives</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => addArrayItem("objectives")}>
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">At the end of the lesson, students should be able to:</p>
        {form.objectives.map((obj, i) => (
          <div key={i} className="flex gap-2">
            <span className="text-sm text-muted-foreground mt-2">{i + 1}.</span>
            <Input value={obj} onChange={e => updateArrayItem("objectives", i, e.target.value)} placeholder="e.g. Define fractions and give examples" />
            {form.objectives.length > 1 && (
              <Button type="button" variant="ghost" size="icon" onClick={() => removeArrayItem("objectives", i)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}
      </Card>

      {/* Previous Knowledge & Teaching Aids */}
      <Card className="p-4 space-y-4">
        <h3 className="font-semibold text-foreground">Entry Behaviour & Resources</h3>
        <div className="space-y-2">
          <Label>Previous Knowledge / Entry Behaviour</Label>
          <Textarea value={form.previous_knowledge} onChange={e => updateField("previous_knowledge", e.target.value)} placeholder="Students have been taught..." rows={2} />
        </div>
        <div className="space-y-2">
          <Label>Instructional Materials / Teaching Aids</Label>
          <Textarea value={form.teaching_aids} onChange={e => updateField("teaching_aids", e.target.value)} placeholder="Textbooks, charts, models..." rows={2} />
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Teaching Methods</Label>
            <Button type="button" variant="outline" size="sm" onClick={() => addArrayItem("teaching_methods")}>
              <Plus className="h-3 w-3 mr-1" /> Add
            </Button>
          </div>
          {form.teaching_methods.map((m, i) => (
            <div key={i} className="flex gap-2">
              <Input value={m} onChange={e => updateArrayItem("teaching_methods", i, e.target.value)} placeholder="e.g. Discussion, Demonstration" />
              {form.teaching_methods.length > 1 && (
                <Button type="button" variant="ghost" size="icon" onClick={() => removeArrayItem("teaching_methods", i)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Presentation Steps */}
      <Card className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground">Presentation Steps</h3>
          <Button type="button" variant="outline" size="sm" onClick={addStep}>
            <Plus className="h-3 w-3 mr-1" /> Add Step
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">Teacher's Activities vs Learner's Activities</p>

        {form.presentation_steps.map((step, i) => (
          <div key={i} className="border rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Input value={step.title} onChange={e => updateStep(i, "title", e.target.value)} className="font-medium max-w-xs" />
              <div className="flex items-center gap-2">
                <Label className="text-xs">Duration (min)</Label>
                <Input type="number" min={1} value={step.duration} onChange={e => updateStep(i, "duration", parseInt(e.target.value) || 5)} className="w-20" />
                {form.presentation_steps.length > 1 && (
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeStep(i)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Teacher's Activities</Label>
                <Textarea value={step.teacher_activity} onChange={e => updateStep(i, "teacher_activity", e.target.value)} rows={3} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Learner's Activities</Label>
                <Textarea value={step.learner_activity} onChange={e => updateStep(i, "learner_activity", e.target.value)} rows={3} />
              </div>
            </div>
          </div>
        ))}
      </Card>

      {/* Evaluation, Assignment, Conclusion */}
      <Card className="p-4 space-y-4">
        <h3 className="font-semibold text-foreground">Evaluation & Wrap-up</h3>
        <div className="space-y-2">
          <Label>Evaluation Questions</Label>
          <Textarea value={form.evaluation} onChange={e => updateField("evaluation", e.target.value)} rows={3} placeholder="Questions to assess understanding..." />
        </div>
        <div className="space-y-2">
          <Label>Assignment / Homework</Label>
          <Textarea value={form.assignment} onChange={e => updateField("assignment", e.target.value)} rows={2} />
        </div>
        <div className="space-y-2">
          <Label>Conclusion / Summary</Label>
          <Textarea value={form.conclusion} onChange={e => updateField("conclusion", e.target.value)} rows={2} />
        </div>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="button" variant="secondary" disabled={saving} onClick={() => handleSubmit(false)}>
          <Save className="h-4 w-4 mr-2" /> Save as Draft
        </Button>
        <Button type="button" disabled={saving} onClick={() => handleSubmit(true)}>
          <Send className="h-4 w-4 mr-2" /> {rejectionReason ? "Resubmit" : "Submit for Approval"}
        </Button>
      </div>
    </div>
  );
}
