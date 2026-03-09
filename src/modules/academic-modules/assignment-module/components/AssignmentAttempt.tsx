import { useState, useEffect, useCallback, useRef } from 'react';
import { CountdownTimer } from './CountdownTimer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Send, AlertTriangle, Save } from 'lucide-react';
import { StudentAnswer, Assignment, AssignmentSubmission, AssignmentQuestion } from '../types';
import { submitAssignment, saveAnswersToDb } from '../hooks/useAssignments';

interface AssignmentAttemptProps {
  assignment: Assignment;
  submission: AssignmentSubmission;
  questions: AssignmentQuestion[];
  onBack: () => void;
}

export function AssignmentAttempt({ assignment, submission, questions, onBack }: AssignmentAttemptProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<StudentAnswer[]>(
    (submission.answers && submission.answers.length > 0)
      ? submission.answers
      : questions.map(q => ({ questionId: q.id, answer: '' }))
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(submission.status === 'submitted' || submission.status === 'auto_submitted' || submission.status === 'graded');
  const [isSaving, setIsSaving] = useState(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers.find(a => a.questionId === currentQuestion?.id)?.answer || '';
  const answeredCount = answers.filter(a => a.answer.trim() !== '').length;
  const progress = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;

  const isLate = new Date(assignment.due_date) < new Date();

  // Auto-save every 30 seconds
  useEffect(() => {
    if (hasSubmitted) return;
    const interval = setInterval(async () => {
      try {
        await saveAnswersToDb(submission.id, answersRef.current);
      } catch (err) {
        console.error('Auto-save failed:', err);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [submission.id, hasSubmitted]);

  const handleAnswerChange = (answer: string) => {
    if (!currentQuestion) return;
    setAnswers(prev => prev.map(a =>
      a.questionId === currentQuestion.id ? { ...a, answer } : a
    ));
  };

  const handleSaveAndExit = async () => {
    setIsSaving(true);
    try {
      await saveAnswersToDb(submission.id, answers);
      toast.success('Answers saved. You can continue later.');
      onBack();
    } catch (err: any) {
      toast.error('Failed to save: ' + err.message);
    }
    setIsSaving(false);
  };

  const handleSubmit = useCallback(async (isAutoSubmit = false) => {
    if (hasSubmitted) return;
    setIsSubmitting(true);

    try {
      await submitAssignment(
        submission.id,
        answers,
        questions,
        assignment.due_date,
        assignment.allow_late_submission,
        assignment.late_penalty_percent
      );
      setHasSubmitted(true);

      if (isAutoSubmit) {
        toast.warning('Time is up! Your assignment has been automatically submitted.');
      } else {
        toast.success('Assignment submitted successfully!');
      }
    } catch (err: any) {
      toast.error('Failed to submit: ' + err.message);
    }
    setIsSubmitting(false);
  }, [assignment, submission, answers, questions, hasSubmitted]);

  const handleTimeUp = useCallback(() => {
    if (!hasSubmitted) handleSubmit(true);
  }, [handleSubmit, hasSubmitted]);

  if (hasSubmitted) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <Send className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Assignment Submitted!</h2>
          <p className="text-muted-foreground mb-6 text-center">
            Your answers have been recorded. Your teacher will review and grade your submission.
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-6">
            <span>Questions Answered: {answeredCount}/{questions.length}</span>
          </div>
          <Button onClick={onBack}>Back to Assignments</Button>
        </CardContent>
      </Card>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between bg-card p-4 rounded-lg shadow-sm">
        <div>
          <h1 className="text-xl font-bold">{assignment.title}</h1>
          <p className="text-sm text-muted-foreground">{assignment.subject} • {assignment.teacher_name}</p>
        </div>
        <CountdownTimer
          durationMinutes={assignment.duration_minutes}
          startTime={submission.started_at}
          onTimeUp={handleTimeUp}
        />
      </div>

      {/* Late warning */}
      {isLate && (
        <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
          <AlertTriangle className="h-4 w-4" />
          <span>This assignment is past due. {assignment.allow_late_submission ? `A ${assignment.late_penalty_percent}% penalty will be applied.` : 'Late submissions are not accepted.'}</span>
        </div>
      )}

      {/* Progress */}
      <Card>
        <CardContent className="py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Progress</span>
            <span className="text-sm font-medium">{answeredCount}/{questions.length} answered</span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Question Navigation Pills */}
      <div className="flex flex-wrap gap-2">
        {questions.map((q, index) => {
          const isAnswered = answers.find(a => a.questionId === q.id)?.answer.trim() !== '';
          return (
            <Button
              key={q.id}
              variant={currentQuestionIndex === index ? 'default' : isAnswered ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setCurrentQuestionIndex(index)}
              className="w-10 h-10"
            >
              {index + 1}
            </Button>
          );
        })}
      </div>

      {/* Question Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Badge variant="outline">{currentQuestion.question_type.replace('_', ' ').toUpperCase()}</Badge>
            <Badge variant="secondary">{currentQuestion.marks} marks</Badge>
          </div>
          <CardTitle className="text-lg mt-2">
            Question {currentQuestionIndex + 1}: {currentQuestion.question_text}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {currentQuestion.question_type === 'objective' && (
            <RadioGroup value={currentAnswer} onValueChange={handleAnswerChange}>
              <div className="space-y-3">
                {(['A', 'B', 'C', 'D', 'E'] as const).map((option) => {
                  const optionText = currentQuestion[`option_${option.toLowerCase()}` as keyof AssignmentQuestion];
                  if (!optionText) return null;
                  return (
                    <div key={option} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                      <RadioGroupItem value={option} id={`option-${option}`} />
                      <Label htmlFor={`option-${option}`} className="flex-1 cursor-pointer">
                        <span className="font-semibold mr-2">{option}.</span> {optionText as string}
                      </Label>
                    </div>
                  );
                })}
              </div>
            </RadioGroup>
          )}

          {currentQuestion.question_type === 'theory' && (
            <Textarea
              value={currentAnswer}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder="Write your answer here..."
              className="mt-2 min-h-[200px]"
            />
          )}

          {currentQuestion.question_type === 'fill_in_gap' && (
            <div className="space-y-2 mt-2">
              <Label>Your Answer</Label>
              <Input
                value={currentAnswer}
                onChange={(e) => handleAnswerChange(e.target.value)}
                placeholder="Type your answer..."
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
          disabled={currentQuestionIndex === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />Previous
        </Button>

        <div className="flex gap-2">
          <Button variant="ghost" onClick={handleSaveAndExit} disabled={isSaving}>
            <Save className="h-4 w-4 mr-1" />{isSaving ? 'Saving...' : 'Save & Exit'}
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="default" disabled={isSubmitting}>
                <Send className="h-4 w-4 mr-2" />Submit
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Submit Assignment?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  You have answered {answeredCount} out of {questions.length} questions.
                  {answeredCount < questions.length && (
                    <span className="block mt-2 text-yellow-600">Warning: Some questions are unanswered!</span>
                  )}
                  <span className="block mt-2">Once submitted, you cannot make changes.</span>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Continue Working</AlertDialogCancel>
                <AlertDialogAction onClick={() => handleSubmit(false)}>Submit Now</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <Button
          variant="outline"
          onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
          disabled={currentQuestionIndex === questions.length - 1}
        >
          Next<ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
