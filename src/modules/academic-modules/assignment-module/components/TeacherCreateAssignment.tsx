import { useState } from 'react';
import { useAssignment } from '../contexts/AssignmentContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Trash2, Save, Clock, BookOpen } from 'lucide-react';
import { Question, QuestionType, AssignmentStatus } from '../types';

interface TeacherCreateAssignmentProps {
  onBack: () => void;
}

export function TeacherCreateAssignment({ onBack }: TeacherCreateAssignmentProps) {
  const { createAssignment, teacherSubject, teacherClasses, currentUserId, currentUserName } = useAssignment();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subject, setSubject] = useState(teacherSubject || '');
  const [selectedClass, setSelectedClass] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [duration, setDuration] = useState(30);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [status, setStatus] = useState<AssignmentStatus>('draft');

  // Only show classes assigned to this teacher
  const availableClasses = teacherClasses || ['JSS 1A', 'JSS 1B', 'JSS 2A', 'JSS 2B', 'JSS 3A', 'JSS 3B', 'SS 1A', 'SS 1B', 'SS 2A', 'SS 2B', 'SS 3A', 'SS 3B'];

  const addQuestion = () => {
    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      type: 'objective',
      question: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      optionE: '',
      correctAnswer: undefined,
      points: 10,
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (index: number, updates: Partial<Question>) => {
    setQuestions(prev => prev.map((q, i) => i === index ? { ...q, ...updates } : q));
  };

  const updateOption = (questionIndex: number, option: 'A' | 'B' | 'C' | 'D' | 'E', value: string) => {
    setQuestions(prev => prev.map((q, i) => {
      if (i !== questionIndex) return q;
      return { ...q, [`option${option}`]: value };
    }));
  };

  const removeQuestion = (index: number) => {
    setQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);

  const handleSave = () => {
    if (!title || !subject || !selectedClass || !dueDate || questions.length === 0) {
      toast.error('Please fill in all required fields and add at least one question.');
      return;
    }

    createAssignment({
      title,
      description,
      subject,
      class: selectedClass,
      teacherId: currentUserId,
      teacherName: currentUserName,
      dueDate,
      duration,
      totalPoints,
      questions,
      status,
    });

    const timestamp = new Date().toLocaleString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    
    toast.success(
      status === 'published' ? 'Assignment published successfully!' : 'Assignment saved as draft.',
      {
        description: `Created by ${currentUserName} at ${timestamp}`
      }
    );
    onBack();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Create New Assignment</h1>
          <p className="text-muted-foreground">Set up an assignment with timed questions for your students</p>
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
              <Label htmlFor="title">Title *</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Chapter 5 Quiz" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject *</Label>
              {teacherSubject ? (
                <Input id="subject" value={teacherSubject} disabled className="bg-muted" />
              ) : (
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mathematics">Mathematics</SelectItem>
                    <SelectItem value="English Language">English Language</SelectItem>
                    <SelectItem value="Basic Science">Basic Science</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="class">Class *</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>
                  {availableClasses.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date *</Label>
              <Input id="dueDate" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the assignment..." />
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Time Duration (minutes) *
            </Label>
            <div className="flex items-center gap-4">
              <Input id="duration" type="number" min={5} max={180} value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-32" />
              <span className="text-sm text-muted-foreground">Students will have {duration} minutes to complete once started</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Questions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Questions
              </CardTitle>
              <CardDescription>Add questions to your assignment</CardDescription>
            </div>
            <Badge variant="secondary">Total: {totalPoints} points</Badge>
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
                    <Select value={question.type} onValueChange={(v: QuestionType) => updateQuestion(qIndex, { type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="objective">Objective (A-E)</SelectItem>
                        <SelectItem value="theory">Theory</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Points</Label>
                    <Input type="number" min={1} value={question.points} onChange={(e) => updateQuestion(qIndex, { points: Number(e.target.value) })} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Question Text</Label>
                  <Textarea value={question.question} onChange={(e) => updateQuestion(qIndex, { question: e.target.value })} placeholder="Enter your question..." rows={3} />
                </div>

                {question.type === 'objective' && (
                  <div className="space-y-4">
                    <Label>Answer Options</Label>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">A</Badge>
                        <Input value={question.optionA || ''} onChange={(e) => updateOption(qIndex, 'A', e.target.value)} placeholder="Option A" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">B</Badge>
                        <Input value={question.optionB || ''} onChange={(e) => updateOption(qIndex, 'B', e.target.value)} placeholder="Option B" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">C</Badge>
                        <Input value={question.optionC || ''} onChange={(e) => updateOption(qIndex, 'C', e.target.value)} placeholder="Option C" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">D</Badge>
                        <Input value={question.optionD || ''} onChange={(e) => updateOption(qIndex, 'D', e.target.value)} placeholder="Option D" />
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="w-8 h-8 flex items-center justify-center">E</Badge>
                        <Input value={question.optionE || ''} onChange={(e) => updateOption(qIndex, 'E', e.target.value)} placeholder="Option E" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Correct Answer</Label>
                      <Select value={question.correctAnswer} onValueChange={(v: 'A' | 'B' | 'C' | 'D' | 'E') => updateQuestion(qIndex, { correctAnswer: v })}>
                        <SelectTrigger><SelectValue placeholder="Select correct answer" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A">A</SelectItem>
                          <SelectItem value="B">B</SelectItem>
                          <SelectItem value="C">C</SelectItem>
                          <SelectItem value="D">D</SelectItem>
                          <SelectItem value="E">E</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {question.type === 'theory' && (
                  <div className="space-y-2">
                    <Label>Answer Space</Label>
                    <p className="text-sm text-muted-foreground">Students will be provided with a text area to write their answers.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          <Button variant="outline" onClick={addQuestion} className="w-full">
            <Plus className="h-4 w-4 mr-2" />
            Add Question
          </Button>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-4">
        <Button variant="outline" onClick={() => { setStatus('draft'); handleSave(); }}>
          <Save className="h-4 w-4 mr-2" />
          Save as Draft
        </Button>
        <Button onClick={() => { setStatus('published'); handleSave(); }}>
          Publish Assignment
        </Button>
      </div>
    </div>
  );
}
