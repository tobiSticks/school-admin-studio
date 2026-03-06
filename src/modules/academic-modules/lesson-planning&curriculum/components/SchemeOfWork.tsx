import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Edit2, Trash2, Download, BookOpen } from "lucide-react";
import { CLASS_LEVELS, TERMS, NIGERIAN_SUBJECTS } from "../hooks/useLessonPlans";
import type { CurriculumTopic, CurriculumFormData } from "../hooks/useCurriculum";
import type { LessonPlan } from "../hooks/useLessonPlans";
import * as XLSX from "xlsx";

interface SchemeOfWorkProps {
  topics: CurriculumTopic[];
  loading: boolean;
  onCreateTopic: (data: CurriculumFormData) => Promise<boolean>;
  onUpdateTopic: (id: string, data: Partial<CurriculumFormData>) => Promise<boolean>;
  onDeleteTopic: (id: string) => Promise<boolean>;
  onToggleCompleted: (id: string, completed: boolean) => Promise<boolean>;
  plans?: LessonPlan[];
  initialOpenAdd?: boolean;
}

const emptyForm: CurriculumFormData = {
  subject: "", class_level: "", term: "1st Term", week_number: 1,
  topic: "", sub_topic: "",
  learning_objectives: [""], learning_activities: [""],
  teaching_resources: [""], assessment_methods: [""],
  periods_required: 1,
};

export function SchemeOfWork({ topics, loading, onCreateTopic, onUpdateTopic, onDeleteTopic, onToggleCompleted, plans = [], initialOpenAdd = false }: SchemeOfWorkProps) {
  const [filterClass, setFilterClass] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterTerm, setFilterTerm] = useState("1st Term");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<CurriculumTopic | null>(null);
  const [form, setForm] = useState<CurriculumFormData>({ ...emptyForm });

  // Auto-open add dialog when navigated with ?action=add
  useEffect(() => {
    if (initialOpenAdd) {
      setEditingTopic(null);
      setForm({ ...emptyForm });
      setDialogOpen(true);
    }
  }, [initialOpenAdd]);

  const filtered = topics.filter(t =>
    (!filterClass || t.class_level === filterClass) &&
    (!filterSubject || t.subject === filterSubject) &&
    t.term === filterTerm
  );

  const weeks = Array.from({ length: 13 }, (_, i) => i + 1);
  const topicsByWeek = (week: number) => filtered.filter(t => t.week_number === week);
  const completedCount = filtered.filter(t => t.is_completed).length;

  const getLinkedPlansCount = (topic: CurriculumTopic) => {
    return plans.filter(p =>
      p.subject === topic.subject &&
      p.class_level === topic.class_level &&
      p.term === topic.term &&
      p.week_number === topic.week_number
    ).length;
  };

  const openCreate = (week?: number) => {
    setEditingTopic(null);
    setForm({ ...emptyForm, term: filterTerm, class_level: filterClass, subject: filterSubject, week_number: week || 1 });
    setDialogOpen(true);
  };

  const openEdit = (topic: CurriculumTopic) => {
    setEditingTopic(topic);
    setForm({
      subject: topic.subject, class_level: topic.class_level, term: topic.term,
      week_number: topic.week_number, topic: topic.topic, sub_topic: topic.sub_topic,
      learning_objectives: topic.learning_objectives.length ? topic.learning_objectives : [""],
      learning_activities: topic.learning_activities.length ? topic.learning_activities : [""],
      teaching_resources: topic.teaching_resources.length ? topic.teaching_resources : [""],
      assessment_methods: topic.assessment_methods.length ? topic.assessment_methods : [""],
      periods_required: topic.periods_required,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (editingTopic) {
      await onUpdateTopic(editingTopic.id, form);
    } else {
      await onCreateTopic(form);
    }
    setDialogOpen(false);
  };

  const updateArray = (field: keyof CurriculumFormData, index: number, value: string) => {
    const arr = [...(form[field] as string[])];
    arr[index] = value;
    setForm(prev => ({ ...prev, [field]: arr }));
  };

  const addToArray = (field: keyof CurriculumFormData) => {
    setForm(prev => ({ ...prev, [field]: [...(prev[field] as string[]), ""] }));
  };

  const exportToExcel = () => {
    const rows = filtered.map(t => ({
      Week: t.week_number,
      Subject: t.subject,
      Class: t.class_level,
      Topic: t.topic,
      "Sub-Topic": t.sub_topic,
      "Periods Required": t.periods_required,
      "Learning Objectives": t.learning_objectives.join("; "),
      "Learning Activities": t.learning_activities.join("; "),
      "Teaching Resources": t.teaching_resources.join("; "),
      "Assessment Methods": t.assessment_methods.join("; "),
      Completed: t.is_completed ? "Yes" : "No",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Scheme of Work");
    const fileName = `Scheme_of_Work_${filterTerm.replace(/\s/g, "_")}${filterSubject ? `_${filterSubject}` : ""}${filterClass ? `_${filterClass}` : ""}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <Select value={filterTerm} onValueChange={setFilterTerm}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterClass || "all"} onValueChange={v => setFilterClass(v === "all" ? "" : v)}>
          <SelectTrigger className="w-36"><SelectValue placeholder="All Classes" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {CLASS_LEVELS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterSubject || "all"} onValueChange={v => setFilterSubject(v === "all" ? "" : v)}>
          <SelectTrigger className="w-44"><SelectValue placeholder="All Subjects" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {NIGERIAN_SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button onClick={() => openCreate()}>
          <Plus className="h-4 w-4 mr-2" /> Add Topic
        </Button>
        {filtered.length > 0 && (
          <Button variant="outline" onClick={exportToExcel}>
            <Download className="h-4 w-4 mr-2" /> Export Excel
          </Button>
        )}
      </div>

      {/* Progress */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{filterTerm} Progress</p>
            <p className="text-2xl font-bold text-foreground">{completedCount}/{filtered.length} topics completed</p>
          </div>
          <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${filtered.length ? (completedCount / filtered.length) * 100 : 0}%` }} />
          </div>
        </div>
      </Card>

      {/* Week Grid */}
      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Loading...</div>
      ) : (
        <div className="space-y-3">
          {weeks.map(week => {
            const weekTopics = topicsByWeek(week);
            return (
              <Card key={week} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-foreground">Week {week}</h4>
                  <Button variant="ghost" size="sm" onClick={() => openCreate(week)}>
                    <Plus className="h-3 w-3 mr-1" /> Add
                  </Button>
                </div>
                {weekTopics.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic">No topics scheduled</p>
                ) : (
                  <div className="space-y-2">
                    {weekTopics.map(topic => {
                      const linkedCount = getLinkedPlansCount(topic);
                      return (
                        <div key={topic.id} className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
                          <Checkbox checked={topic.is_completed} onCheckedChange={(checked) => onToggleCompleted(topic.id, !!checked)} />
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${topic.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>{topic.topic}</p>
                            <div className="flex gap-2 mt-0.5 flex-wrap">
                              <Badge variant="secondary" className="text-xs">{topic.subject}</Badge>
                              <Badge variant="outline" className="text-xs">{topic.class_level}</Badge>
                              <span className="text-xs text-muted-foreground">{topic.periods_required} period(s)</span>
                              {linkedCount > 0 && (
                                <Badge variant="outline" className="text-xs gap-1">
                                  <BookOpen className="h-3 w-3" />
                                  {linkedCount} plan{linkedCount > 1 ? "s" : ""}
                                </Badge>
                              )}
                            </div>
                          </div>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(topic)}>
                            <Edit2 className="h-3 w-3" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => onDeleteTopic(topic.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingTopic ? "Edit Topic" : "Add Curriculum Topic"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Subject</Label>
                <Select value={form.subject} onValueChange={v => setForm(p => ({ ...p, subject: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{NIGERIAN_SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Class</Label>
                <Select value={form.class_level} onValueChange={v => setForm(p => ({ ...p, class_level: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{CLASS_LEVELS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Term</Label>
                <Select value={form.term} onValueChange={v => setForm(p => ({ ...p, term: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Week</Label>
                <Input type="number" min={1} max={13} value={form.week_number} onChange={e => setForm(p => ({ ...p, week_number: parseInt(e.target.value) || 1 }))} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Topic</Label>
              <Input value={form.topic} onChange={e => setForm(p => ({ ...p, topic: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Sub-topic</Label>
              <Input value={form.sub_topic} onChange={e => setForm(p => ({ ...p, sub_topic: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Periods Required</Label>
              <Input type="number" min={1} value={form.periods_required} onChange={e => setForm(p => ({ ...p, periods_required: parseInt(e.target.value) || 1 }))} />
            </div>

            {(["learning_objectives", "learning_activities", "teaching_resources", "assessment_methods"] as const).map(field => (
              <div key={field} className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs capitalize">{field.replace(/_/g, " ")}</Label>
                  <Button type="button" variant="ghost" size="sm" onClick={() => addToArray(field)}>
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
                {(form[field] as string[]).map((item, i) => (
                  <Input key={i} value={item} onChange={e => updateArray(field, i, e.target.value)} placeholder={`Enter ${field.replace(/_/g, " ").slice(0, -1)}`} />
                ))}
              </div>
            ))}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>{editingTopic ? "Update" : "Add Topic"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
