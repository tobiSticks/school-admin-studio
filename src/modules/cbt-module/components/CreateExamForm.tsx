import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Save, ArrowLeft, GripVertical } from 'lucide-react';
import { useCBT } from '../contexts/CBTContext';
import { CBTQuestion, ExamType, QuestionType } from '../types';
import { toast } from 'sonner';

interface CreateExamFormProps {
  onBack: () => void;
}

export function CreateExamForm({ onBack }: CreateExamFormProps) {
  const { createExam, teacherSubject, teacherClasses } = useCBT();
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('1. Read each question carefully before answering.\n2. All objective questions carry equal marks.\n3. Theory questions should be answered in detail.\n4. No calculator is allowed unless stated.\n5. Any form of cheating will result in disqualification.');
  const [subject, setSubject] = useState(teacherSubject || '');
  const [selectedClass, setSelectedClass] = useState('');
  const [examType, setExamType] = useState<ExamType>('exam');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('09:00');
  const [duration, setDuration] = useState(60);
  const [passingScore, setPassingScore] = useState(40);
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(true);
  const [showResultsImmediately, setShowResultsImmediately] = useState(false);
  const [allowReview, setAllowReview] = useState(true);
  const [maxAttempts, setMaxAttempts] = useState(1);
  const [questions, setQuestions] = useState<CBTQuestion[]>([]);

  const addQuestion = (type: QuestionType) => {
    const newQuestion: CBTQuestion = {
      id: `q-${Date.now()}`,
      type,
      question: '',
      points: type === 'objective' ? 5 : 15,
      ...(type === 'objective' && {
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        correctAnswer: 'A' as const,
      }),
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (index: number, updates: Partial<CBTQuestion>) => {
    const updated = [...questions];
    updated[index] = { ...updated[index], ...updates };
    setQuestions(updated);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const calculateTotalPoints = () => {
    return questions.reduce((sum, q) => sum + q.points, 0);
  };

  const handleSubmit = (status: 'draft' | 'scheduled') => {
    if (!title.trim()) {
      toast.error('Please enter a title for the exam');
      return;
    }
    if (!selectedClass) {
      toast.error('Please select a class');
      return;
    }
    if (questions.length === 0) {
      toast.error('Please add at least one question');
      return;
    }
    if (status === 'scheduled' && !scheduledDate) {
      toast.error('Please select a scheduled date');
      return;
    }

    createExam({
      title,
      description,
      instructions,
      subject,
      class: selectedClass,
      examType,
      teacherId: '',
      teacherName: '',
      scheduledDate,
      scheduledTime,
      duration,
      totalPoints: calculateTotalPoints(),
      passingScore,
      questions,
      status,
      shuffleQuestions,
      shuffleOptions,
      showResultsImmediately,
      allowReview,
      maxAttempts,
    });

    toast.success(`Exam ${status === 'draft' ? 'saved as draft' : 'scheduled'} successfully!`);
    onBack();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
        <h2 className="text-2xl font-bold">Create New Exam</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Exam Details */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Exam Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label>Title</Label>
                <Input 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="Enter exam title"
                />
              </div>
              
              <div className="md:col-span-2">
                <Label>Description</Label>
                <Textarea 
                  value={description} 
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of the exam"
                  rows={2}
                />
              </div>

              <div>
                <Label>Subject</Label>
                <Input value={subject} onChange={(e) => setSubject(e.target.value)} disabled={!!teacherSubject} />
              </div>

              <div>
                <Label>Class</Label>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    {(teacherClasses || ['JSS 1A', 'JSS 1B', 'JSS 2A', 'JSS 2B', 'JSS 3A', 'JSS 3B', 'SS 1A', 'SS 1B', 'SS 2A', 'SS 2B', 'SS 3A', 'SS 3B']).map(cls => (
                      <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Exam Type</Label>
                <Select value={examType} onValueChange={(v) => setExamType(v as ExamType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="exam">Examination</SelectItem>
                    <SelectItem value="test">Test</SelectItem>
                    <SelectItem value="quiz">Quiz</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Duration (minutes)</Label>
                <Input 
                  type="number" 
                  value={duration} 
                  onChange={(e) => setDuration(parseInt(e.target.value) || 60)}
                  min={5}
                  max={180}
                />
              </div>

              <div>
                <Label>Scheduled Date</Label>
                <Input 
                  type="date" 
                  value={scheduledDate} 
                  onChange={(e) => setScheduledDate(e.target.value)}
                />
              </div>

              <div>
                <Label>Scheduled Time</Label>
                <Input 
                  type="time" 
                  value={scheduledTime} 
                  onChange={(e) => setScheduledTime(e.target.value)}
                />
              </div>

              <div>
                <Label>Passing Score (%)</Label>
                <Input 
                  type="number" 
                  value={passingScore} 
                  onChange={(e) => setPassingScore(parseInt(e.target.value) || 40)}
                  min={0}
                  max={100}
                />
              </div>

              <div>
                <Label>Max Attempts</Label>
                <Input 
                  type="number" 
                  value={maxAttempts} 
                  onChange={(e) => setMaxAttempts(parseInt(e.target.value) || 1)}
                  min={1}
                  max={5}
                />
              </div>

              <div className="md:col-span-2">
                <Label>Instructions</Label>
                <Textarea 
                  value={instructions} 
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={4}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="shuffle-questions">Shuffle Questions</Label>
              <Switch 
                id="shuffle-questions"
                checked={shuffleQuestions}
                onCheckedChange={setShuffleQuestions}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="shuffle-options">Shuffle Options</Label>
              <Switch 
                id="shuffle-options"
                checked={shuffleOptions}
                onCheckedChange={setShuffleOptions}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="show-results">Show Results Immediately</Label>
              <Switch 
                id="show-results"
                checked={showResultsImmediately}
                onCheckedChange={setShowResultsImmediately}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="allow-review">Allow Review After Submission</Label>
              <Switch 
                id="allow-review"
                checked={allowReview}
                onCheckedChange={setAllowReview}
              />
            </div>

            <div className="pt-4 border-t">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">{calculateTotalPoints()}</p>
                <p className="text-sm text-muted-foreground">Total Points</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4 text-center">
                <div>
                  <p className="text-xl font-semibold">{questions.filter(q => q.type === 'objective').length}</p>
                  <p className="text-xs text-muted-foreground">Objective</p>
                </div>
                <div>
                  <p className="text-xl font-semibold">{questions.filter(q => q.type === 'theory').length}</p>
                  <p className="text-xs text-muted-foreground">Theory</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Questions Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Questions ({questions.length})</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => addQuestion('objective')} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Objective
              </Button>
              <Button variant="outline" onClick={() => addQuestion('theory')} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Theory
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px] pr-4">
            <div className="space-y-4">
              {questions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p>No questions added yet.</p>
                  <p className="text-sm">Click the buttons above to add questions.</p>
                </div>
              ) : (
                questions.map((q, index) => (
                  <Card key={q.id} className="border-border/50">
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <GripVertical className="h-5 w-5 cursor-grab" />
                          <span className="font-medium text-lg">{index + 1}.</span>
                        </div>
                        
                        <div className="flex-1 space-y-4">
                          <div className="flex items-center gap-2">
                            <Badge variant={q.type === 'objective' ? 'default' : 'secondary'}>
                              {q.type === 'objective' ? 'Objective' : 'Theory'}
                            </Badge>
                            <Input 
                              type="number"
                              value={q.points}
                              onChange={(e) => updateQuestion(index, { points: parseInt(e.target.value) || 0 })}
                              className="w-20"
                              min={1}
                            />
                            <span className="text-sm text-muted-foreground">points</span>
                          </div>

                          <Textarea
                            value={q.question}
                            onChange={(e) => updateQuestion(index, { question: e.target.value })}
                            placeholder="Enter your question..."
                            rows={2}
                          />

                          {q.type === 'objective' && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {(['A', 'B', 'C', 'D', 'E'] as const).map((opt) => (
                                <div key={opt} className="flex items-center gap-2">
                                  <Button
                                    type="button"
                                    variant={q.correctAnswer === opt ? 'default' : 'outline'}
                                    size="sm"
                                    className="w-8 h-8 p-0"
                                    onClick={() => updateQuestion(index, { correctAnswer: opt })}
                                  >
                                    {opt}
                                  </Button>
                                  <Input
                                    value={q[`option${opt}` as keyof CBTQuestion] as string || ''}
                                    onChange={(e) => updateQuestion(index, { [`option${opt}`]: e.target.value })}
                                    placeholder={`Option ${opt}`}
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeQuestion(index)}
                          className="text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={() => handleSubmit('draft')} className="gap-2">
          <Save className="h-4 w-4" />
          Save as Draft
        </Button>
        <Button onClick={() => handleSubmit('scheduled')} className="gap-2">
          <Save className="h-4 w-4" />
          Schedule Exam
        </Button>
      </div>
    </div>
  );
}
