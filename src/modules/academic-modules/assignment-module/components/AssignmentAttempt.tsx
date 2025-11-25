import { useState, useEffect, useCallback } from 'react';
import { useAssignment } from '../contexts/AssignmentContext';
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
import { ChevronLeft, ChevronRight, Send, AlertTriangle } from 'lucide-react';
import { StudentAnswer, Assignment, Submission } from '../types';

interface AssignmentAttemptProps {
  assignment: Assignment;
  submission: Submission;
  onBack: () => void;
}

export function AssignmentAttempt({ assignment, submission, onBack }: AssignmentAttemptProps) {
  const { submitAssignment } = useAssignment();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<StudentAnswer[]>(
    submission.answers.length > 0 
      ? submission.answers 
      : assignment.questions.map(q => ({ questionId: q.id, answer: '' }))
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(submission.status === 'submitted' || submission.status === 'auto_submitted');

  const currentQuestion = assignment.questions[currentQuestionIndex];
  const currentAnswer = answers.find(a => a.questionId === currentQuestion.id)?.answer || '';
  const answeredCount = answers.filter(a => a.answer.trim() !== '').length;
  const progress = (answeredCount / assignment.questions.length) * 100;

  const handleAnswerChange = (answer: string) => {
    setAnswers(prev => prev.map(a => 
      a.questionId === currentQuestion.id ? { ...a, answer } : a
    ));
  };

  const handleSubmit = useCallback((isAutoSubmit = false) => {
    if (hasSubmitted) return;
    
    setIsSubmitting(true);
    
    // Simulate submission delay
    setTimeout(() => {
      submitAssignment(assignment.id, answers);
      setHasSubmitted(true);
      setIsSubmitting(false);
      
      if (isAutoSubmit) {
        toast.warning('Time is up! Your assignment has been automatically submitted.');
      } else {
        toast.success('Assignment submitted successfully!');
      }
    }, 1000);
  }, [assignment.id, answers, hasSubmitted, submitAssignment]);

  const handleTimeUp = useCallback(() => {
    if (!hasSubmitted) {
      handleSubmit(true);
    }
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
            <span>Questions Answered: {answeredCount}/{assignment.questions.length}</span>
          </div>
          <Button onClick={onBack}>Back to Assignments</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between bg-card p-4 rounded-lg shadow-sm">
        <div>
          <h1 className="text-xl font-bold">{assignment.title}</h1>
          <p className="text-sm text-muted-foreground">{assignment.subject} • {assignment.teacherName}</p>
        </div>
        <CountdownTimer
          durationMinutes={assignment.duration}
          startTime={submission.startedAt}
          onTimeUp={handleTimeUp}
        />
      </div>

      {/* Progress */}
      <Card>
        <CardContent className="py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Progress</span>
            <span className="text-sm font-medium">{answeredCount}/{assignment.questions.length} answered</span>
          </div>
          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Question Navigation Pills */}
      <div className="flex flex-wrap gap-2">
        {assignment.questions.map((q, index) => {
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
            <Badge variant="outline">{currentQuestion.type.replace('_', ' ').toUpperCase()}</Badge>
            <Badge variant="secondary">{currentQuestion.points} points</Badge>
          </div>
          <CardTitle className="text-lg mt-2">
            Question {currentQuestionIndex + 1}: {currentQuestion.question}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {currentQuestion.type === 'multiple_choice' && (
            <RadioGroup value={currentAnswer} onValueChange={handleAnswerChange}>
              <div className="space-y-3">
                {currentQuestion.options?.map((option, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          )}

          {currentQuestion.type === 'true_false' && (
            <RadioGroup value={currentAnswer} onValueChange={handleAnswerChange}>
              <div className="space-y-3">
                {['True', 'False'].map((option) => (
                  <div key={option} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value={option} id={option} />
                    <Label htmlFor={option} className="flex-1 cursor-pointer">{option}</Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          )}

          {currentQuestion.type === 'short_answer' && (
            <Input
              value={currentAnswer}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder="Type your answer here..."
              className="mt-2"
            />
          )}

          {currentQuestion.type === 'essay' && (
            <Textarea
              value={currentAnswer}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder="Write your essay response here..."
              className="mt-2 min-h-[200px]"
            />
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
          <ChevronLeft className="h-4 w-4 mr-1" />
          Previous
        </Button>

        <div className="flex gap-2">
          <Button variant="ghost" onClick={onBack}>
            Save & Exit
          </Button>
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="default" disabled={isSubmitting}>
                <Send className="h-4 w-4 mr-2" />
                Submit Assignment
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Submit Assignment?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  You have answered {answeredCount} out of {assignment.questions.length} questions.
                  {answeredCount < assignment.questions.length && (
                    <span className="block mt-2 text-yellow-600">
                      Warning: Some questions are unanswered!
                    </span>
                  )}
                  <span className="block mt-2">
                    Once submitted, you cannot make any changes.
                  </span>
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Continue Working</AlertDialogCancel>
                <AlertDialogAction onClick={() => handleSubmit(false)}>
                  Submit Now
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>

        <Button
          variant="outline"
          onClick={() => setCurrentQuestionIndex(prev => Math.min(assignment.questions.length - 1, prev + 1))}
          disabled={currentQuestionIndex === assignment.questions.length - 1}
        >
          Next
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
