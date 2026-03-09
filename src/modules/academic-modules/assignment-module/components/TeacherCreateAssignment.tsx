import { useState, useEffect } from 'react';
import { useAssignment } from '../contexts/AssignmentContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Plus, Trash2, Save, Clock, BookOpen } from 'lucide-react';
import { AssignmentQuestion, QuestionType, AssignmentStatus, Assignment, NIGERIAN_SUBJECTS, NIGERIAN_CLASSES, CLASS_ARMS, TERMS, ASSIGNMENT_CATEGORIES } from '../types';
import { createAssignment, updateAssignment } from '../hooks/useAssignments';
import { supabase } from '@/integrations/supabase/client';

interface TeacherCreateAssignmentProps {
  onBack: () => void;
  editAssignment?: Assignment;
}

interface LocalQuestion {
  id: string;
  question_type: QuestionType;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  option_e: string;
  correct_answer: string;
  marks: number;
}

export function TeacherCreateAssignment({ onBack, editAssignment }: TeacherCreateAssignmentProps) {
  const { schoolId, refetchAssignments } = useAssignment();
  const isEditMode = !!editAssignment;

  const [title, setTitle] = useState(editAssignment?.title || '');
  const [description, setDescription] = useState(editAssignment?.description || '');
  const [subject, setSubject] = useState(editAssignment?.subject || '');
  const [classLevel, setClassLevel] = useState(editAssignment?.class_level || '');
  const [classArm, setClassArm] = useState(editAssignment?.class_arm || '');
  const [dueDate, setDueDate] = useState(editAssignment?.due_date || '');
  const [duration, setDuration] = useState(editAssignment?.duration_minutes || 30);
  const [category, setCategory] = useState<string>(editAssignment?.category || 'homework');
  const [term, setTerm] = useState(editAssignment?.term || '1st Term');
  const [academicSession, setAcademicSession] = useState(editAssignment?.academic_session || '');
  const [instructions, setInstructions] = useState(editAssignment?.instructions || '');
  const [allowLate, setAllowLate] = useState(editAssignment?.allow_late_submission ?? true);
  const [latePenalty, setLatePenalty] = useState(editAssignment?.late_penalty_percent || 10);
  const [questions, setQuestions] = useState<LocalQuestion[]>([]);
  const [saving, setSaving] = useState(false);

  // Load existing questions in edit mode
  useEffect(() => {
    if (editAssignment) {
      (async () => {
        const { data } = await supabase
          .from('assignment_questions')
          .select('*')
          .eq('assignment_id', editAssignment.id)
          .order('question_number');
        if (data) {
          setQuestions(data.map(q => ({
            id: q.id,
            question_type: q.question_type as QuestionType,
            question_text: q.question_text,
            option_a: q.option_a || '',
            option_b: q.option_b || '',
            option_c: q.option_c || '',
            option_d: q.option_d || '',
            option_e: q.option_e || '',
            correct_answer: q.correct_answer || '',
            marks: q.marks,
          })));
        }
      })();
    }
  }, [editAssignment]);

  const addQuestion = () => {
    setQuestions(prev => [...prev, {
      id: crypto.randomUUID(),
      question_type: 'objective',
      question_text: '',
      option_a: '', option_b: '', option_c: '', option_d: '', option_e: '',
      correct_answer: '',
      marks: 2,
    }]);
  };

  const updateQuestion = (index: number, updates: Partial<LocalQuestion>) => {
    setQuestions(prev => prev.map((q, i) => i === index ? { ...q, ...updates } : q));
  };

  const removeQuestion = (index: number) => {
    setQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);

  const handleSave = async (status: AssignmentStatus) => {
    if (!title || !subject || !classLevel || !dueDate || questions.length === 0) {
      toast.error('Please fill in all required fields and add at least one question.');
      return;
    }
    if (!schoolId) {
      toast.error('No school context found.');
      return;
    }

    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('user_id', user.id)
        .maybeSingle();

      const teacherName = profile?.full_name || 'Teacher';
      const classDisplay = classArm ? `${classLevel}${classArm}` : classLevel;

      if (isEditMode && editAssignment) {
        // Update existing draft
        await updateAssignment(editAssignment.id, {
          title, description, subject,
          class_level: classDisplay, class_arm: classArm,
          due_date: dueDate, duration_minutes: duration,
          total_marks: totalMarks, category, term,
          academic_session: academicSession,
          allow_late_submission: allowLate,
          late_penalty_percent: allowLate ? latePenalty : 0,
          status, instructions,
        });

        // Replace questions: delete old, insert new
        await supabase.from('assignment_questions').delete().eq('assignment_id', editAssignment.id);
        if (questions.length > 0) {
          const questionRows = questions.map((q, i) => ({
            assignment_id: editAssignment.id,
            school_id: schoolId,
            question_number: i + 1,
            question_type: q.question_type,
            question_text: q.question_text,
            option_a: q.option_a || null,
            option_b: q.option_b || null,
            option_c: q.option_c || null,
            option_d: q.option_d || null,
            option_e: q.option_e || null,
            correct_answer: q.correct_answer || null,
            marks: q.marks,
          }));
          await supabase.from('assignment_questions').insert(questionRows);
        }

        toast.success(status === 'published' ? 'Assignment updated and published!' : 'Draft updated.');
      } else {
        await createAssignment({
          school_id: schoolId,
          title, description, subject,
          class_level: classDisplay, class_arm: classArm,
          teacher_id: user.id, teacher_name: teacherName,
          due_date: dueDate, duration_minutes: duration,
          total_marks: totalMarks, category, term,
          academic_session: academicSession,
          allow_late_submission: allowLate,
          late_penalty_percent: allowLate ? latePenalty : 0,
          status, instructions, created_by: user.id,
          questions: questions.map(q => ({
            question_number: 0,
            question_type: q.question_type,
            question_text: q.question_text,
            option_a: q.option_a || null,
            option_b: q.option_b || null,
            option_c: q.option_c || null,
            option_d: q.option_d || null,
            option_e: q.option_e || null,
            correct_answer: q.correct_answer || null,
            marks: q.marks,
          })),
        });

        toast.success(status === 'published' ? 'Assignment published!' : 'Draft saved.');
      }

      refetchAssignments();
      onBack();
    } catch (err: any) {
      toast.error('Failed to save: ' + err.message);
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{isEditMode ? 'Edit Assignment' : 'Create New Assignment'}</h1>
          <p className="text-muted-foreground">Set up homework, classwork, test or project for your students</p>
        </div>
        <Button variant="outline" onClick={onBack}>Cancel</Button>
      </div>

      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Assignment Details</CardTitle>
          <CardDescription>Basic information about the assignment</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Chapter 5 Homework" />
            </div>
            <div className="space-y-2">
              <Label>Category *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ASSIGNMENT_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Subject *</Label>
              <Select value={subject} onValueChange={setSubject}>
                <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                <SelectContent>
                  {NIGERIAN_SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Class *</Label>
              <div className="flex gap-2">
                <Select value={classLevel} onValueChange={setClassLevel}>
                  <SelectTrigger className="flex-1"><SelectValue placeholder="Class" /></SelectTrigger>
                  <SelectContent>
                    {NIGERIAN_CLASSES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={classArm} onValueChange={setClassArm}>
                  <SelectTrigger className="w-20"><SelectValue placeholder="Arm" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value=" ">All</SelectItem>
                    {CLASS_ARMS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Term</Label>
              <Select value={term} onValueChange={setTerm}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Academic Session</Label>
              <Input value={academicSession} onChange={(e) => setAcademicSession(e.target.value)} placeholder="e.g., 2025/2026" />
            </div>
            <div className="space-y-2">
              <Label>Due Date *</Label>
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2"><Clock className="h-4 w-4" />Duration (minutes)</Label>
              <Input type="number" min={5} max={180} value={duration} onChange={(e) => setDuration(Number(e.target.value))} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description / Instructions</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the assignment..." />
          </div>

          <div className="flex items-center gap-4 p-3 bg-muted rounded-lg">
            <Switch checked={allowLate} onCheckedChange={setAllowLate} />
            <div className="flex-1">
              <Label>Allow Late Submission</Label>
              <p className="text-xs text-muted-foreground">Students can submit after the due date</p>
            </div>
            {allowLate && (
              <div className="flex items-center gap-2">
                <Label className="text-sm">Penalty:</Label>
                <Input type="number" min={0} max={100} value={latePenalty} onChange={(e) => setLatePenalty(Number(e.target.value))} className="w-20" />
                <span className="text-sm text-muted-foreground">%</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Questions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5" />Questions</CardTitle>
              <CardDescription>Add questions to your assignment</CardDescription>
            </div>
            <Badge variant="secondary">Total: {totalMarks} marks</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {questions.map((question, qIndex) => (
            <Card key={question.id} className="border-l-4 border-l-primary">
              <CardContent className="pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <Badge>Question {qIndex + 1}</Badge>
                  <Button variant="ghost" size="sm" onClick={() => removeQuestion(qIndex)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Question Type</Label>
                    <Select value={question.question_type} onValueChange={(v: QuestionType) => updateQuestion(qIndex, { question_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="objective">Objective (A-E)</SelectItem>
                        <SelectItem value="theory">Theory</SelectItem>
                        <SelectItem value="fill_in_gap">Fill in the Gap</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Marks</Label>
                    <Input type="number" min={1} value={question.marks} onChange={(e) => updateQuestion(qIndex, { marks: Number(e.target.value) })} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Question Text</Label>
                  <Textarea value={question.question_text} onChange={(e) => updateQuestion(qIndex, { question_text: e.target.value })} placeholder="Enter your question..." rows={3} />
                </div>

                {question.question_type === 'objective' && (
                  <div className="space-y-4">
                    <Label>Answer Options</Label>
                    <div className="space-y-2">
                      {(['A', 'B', 'C', 'D', 'E'] as const).map(opt => (
                        <div key={opt} className="flex items-center gap-2">
                          <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">{opt}</Badge>
                          <Input
                            value={(question as any)[`option_${opt.toLowerCase()}`] || ''}
                            onChange={(e) => updateQuestion(qIndex, { [`option_${opt.toLowerCase()}`]: e.target.value } as any)}
                            placeholder={`Option ${opt}`}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      <Label>Correct Answer</Label>
                      <Select value={question.correct_answer} onValueChange={(v) => updateQuestion(qIndex, { correct_answer: v })}>
                        <SelectTrigger><SelectValue placeholder="Select correct answer" /></SelectTrigger>
                        <SelectContent>
                          {['A', 'B', 'C', 'D', 'E'].map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {question.question_type === 'fill_in_gap' && (
                  <div className="space-y-2">
                    <Label>Correct Answer</Label>
                    <Input value={question.correct_answer} onChange={(e) => updateQuestion(qIndex, { correct_answer: e.target.value })} placeholder="Enter the correct answer" />
                    <p className="text-xs text-muted-foreground">Use ____ in the question text to indicate the blank. Auto-graded (case-insensitive).</p>
                  </div>
                )}

                {question.question_type === 'theory' && (
                  <p className="text-sm text-muted-foreground">Students will write their answer in a text area. Manual grading required.</p>
                )}
              </CardContent>
            </Card>
          ))}

          <Button variant="outline" onClick={addQuestion} className="w-full">
            <Plus className="h-4 w-4 mr-2" />Add Question
          </Button>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4">
        <Button variant="outline" onClick={() => handleSave('draft')} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />{saving ? 'Saving...' : 'Save as Draft'}
        </Button>
        <Button onClick={() => handleSave('published')} disabled={saving}>
          {saving ? 'Publishing...' : 'Publish Assignment'}
        </Button>
      </div>
    </div>
  );
}
