import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { ChevronLeft, ChevronRight, Flag, Send, AlertTriangle } from 'lucide-react';
import { useCBT } from '../contexts/CBTContext';
import { CBTExam, StudentAnswer } from '../types';
import { CountdownTimer } from './CountdownTimer';
import { toast } from 'sonner';

interface ExamInterfaceProps {
  exam: CBTExam;
  onComplete: () => void;
}

export function ExamInterface({ exam, onComplete }: ExamInterfaceProps) {
  const { submitExam, getStudentSubmission, currentUserId } = useCBT();
  const submission = getStudentSubmission(exam.id, currentUserId);
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<StudentAnswer[]>([]);
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showTimeUpDialog, setShowTimeUpDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const questions = exam.questions;
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  // Initialize answers from existing submission
  useEffect(() => {
    if (submission?.answers && submission.answers.length > 0) {
      setAnswers(submission.answers);
    }
  }, [submission]);

  const getAnswerForQuestion = (questionId: string) => {
    return answers.find(a => a.questionId === questionId)?.answer || '';
  };

  const setAnswerForQuestion = (questionId: string, answer: string) => {
    setAnswers(prev => {
      const existing = prev.findIndex(a => a.questionId === questionId);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { questionId, answer };
        return updated;
      }
      return [...prev, { questionId, answer }];
    });
  };

  const toggleFlag = (questionId: string) => {
    setFlaggedQuestions(prev => {
      const updated = new Set(prev);
      if (updated.has(questionId)) {
        updated.delete(questionId);
      } else {
        updated.add(questionId);
      }
      return updated;
    });
  };

  const handleTimeUp = useCallback(() => {
    setShowTimeUpDialog(true);
  }, []);

  const handleAutoSubmit = useCallback(() => {
    setIsSubmitting(true);
    submitExam(exam.id, answers, true);
    toast.warning('Time up! Your exam has been automatically submitted.');
    setShowTimeUpDialog(false);
    onComplete();
  }, [submitExam, exam.id, answers, onComplete]);

  const handleManualSubmit = () => {
    setIsSubmitting(true);
    submitExam(exam.id, answers, false);
    toast.success('Exam submitted successfully!');
    setShowSubmitDialog(false);
    onComplete();
  };

  const answeredCount = questions.filter(q => getAnswerForQuestion(q.id)).length;
  const unansweredCount = questions.length - answeredCount;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border/50 shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <h1 className="text-lg font-bold truncate">{exam.title}</h1>
              <p className="text-sm text-muted-foreground">{exam.subject} • {exam.class}</p>
            </div>
            
            {submission?.startedAt && (
              <CountdownTimer
                durationMinutes={exam.duration}
                startTime={submission.startedAt}
                onTimeUp={handleTimeUp}
              />
            )}
          </div>
          
          <div className="mt-3">
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-1">
              <span>Question {currentQuestionIndex + 1} of {questions.length}</span>
              <span>{answeredCount} answered</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Navigator - Mobile Toggle & Desktop Sidebar */}
          <Card className="lg:col-span-1 order-2 lg:order-1">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Question Navigator</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const isAnswered = !!getAnswerForQuestion(q.id);
                  const isFlagged = flaggedQuestions.has(q.id);
                  const isCurrent = idx === currentQuestionIndex;
                  
                  return (
                    <Button
                      key={q.id}
                      variant={isCurrent ? 'default' : 'outline'}
                      size="sm"
                      className={`relative h-10 w-10 p-0 ${
                        isAnswered && !isCurrent ? 'bg-green-500/10 border-green-500/50 text-green-600' : ''
                      } ${isFlagged ? 'ring-2 ring-yellow-500' : ''}`}
                      onClick={() => setCurrentQuestionIndex(idx)}
                    >
                      {idx + 1}
                      {isFlagged && (
                        <Flag className="absolute -top-1 -right-1 h-3 w-3 text-yellow-500 fill-yellow-500" />
                      )}
                    </Button>
                  );
                })}
              </div>
              
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 rounded bg-green-500/20 border border-green-500/50" />
                  <span className="text-muted-foreground">Answered ({answeredCount})</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 rounded border border-border" />
                  <span className="text-muted-foreground">Unanswered ({unansweredCount})</span>
                </div>
                <div className="flex items-center gap-2">
                  <Flag className="h-4 w-4 text-yellow-500" />
                  <span className="text-muted-foreground">Flagged ({flaggedQuestions.size})</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Question Content */}
          <Card className="lg:col-span-3 order-1 lg:order-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Badge variant={currentQuestion.type === 'objective' ? 'default' : 'secondary'}>
                    {currentQuestion.type === 'objective' ? 'Objective' : 'Theory'}
                  </Badge>
                  <span className="text-sm text-muted-foreground">{currentQuestion.points} points</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={flaggedQuestions.has(currentQuestion.id) ? 'text-yellow-500' : ''}
                >
                  <Flag className={`h-4 w-4 ${flaggedQuestions.has(currentQuestion.id) ? 'fill-yellow-500' : ''}`} />
                  {flaggedQuestions.has(currentQuestion.id) ? 'Flagged' : 'Flag'}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-lg whitespace-pre-wrap">{currentQuestion.question}</div>

              {currentQuestion.type === 'objective' ? (
                <RadioGroup
                  value={getAnswerForQuestion(currentQuestion.id)}
                  onValueChange={(value) => setAnswerForQuestion(currentQuestion.id, value)}
                  className="space-y-3"
                >
                  {(['A', 'B', 'C', 'D', 'E'] as const).map((opt) => {
                    const optionValue = currentQuestion[`option${opt}` as keyof typeof currentQuestion] as string;
                    if (!optionValue) return null;
                    
                    return (
                      <div key={opt} className="flex items-center">
                        <RadioGroupItem value={opt} id={`option-${opt}`} className="peer sr-only" />
                        <Label
                          htmlFor={`option-${opt}`}
                          className="flex flex-1 items-center gap-4 rounded-lg border-2 border-muted p-4 cursor-pointer transition-all hover:bg-muted/50 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 font-semibold">
                            {opt}
                          </span>
                          <span className="flex-1">{optionValue}</span>
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              ) : (
                <Textarea
                  value={getAnswerForQuestion(currentQuestion.id)}
                  onChange={(e) => setAnswerForQuestion(currentQuestion.id, e.target.value)}
                  placeholder="Type your answer here..."
                  rows={8}
                  className="resize-none"
                />
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentQuestionIndex === 0}
                  className="gap-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                {currentQuestionIndex === questions.length - 1 ? (
                  <Button onClick={() => setShowSubmitDialog(true)} className="gap-2">
                    <Send className="h-4 w-4" />
                    Submit Exam
                  </Button>
                ) : (
                  <Button
                    onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
                    className="gap-2"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Submit Confirmation Dialog */}
      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Exam?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>Are you sure you want to submit your exam?</p>
                {unansweredCount > 0 && (
                  <div className="flex items-center gap-2 p-3 bg-yellow-500/10 rounded-lg text-yellow-600">
                    <AlertTriangle className="h-5 w-5" />
                    <span>You have {unansweredCount} unanswered question{unansweredCount > 1 ? 's' : ''}.</span>
                  </div>
                )}
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{answeredCount}</p>
                    <p className="text-sm text-muted-foreground">Answered</p>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <p className="text-2xl font-bold text-red-600">{unansweredCount}</p>
                    <p className="text-sm text-muted-foreground">Unanswered</p>
                  </div>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Review Answers</AlertDialogCancel>
            <AlertDialogAction onClick={handleManualSubmit} disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Exam'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Time Up Dialog */}
      <AlertDialog open={showTimeUpDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Time's Up!
            </AlertDialogTitle>
            <AlertDialogDescription>
              Your exam time has expired. Your answers will be automatically submitted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleAutoSubmit}>
              Submit Now
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
