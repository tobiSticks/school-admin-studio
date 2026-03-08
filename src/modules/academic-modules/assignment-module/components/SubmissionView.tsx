import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Clock, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { Assignment, AssignmentSubmission, AssignmentQuestion } from '../types';

interface SubmissionViewProps {
  assignment: Assignment;
  submission: AssignmentSubmission;
  questions: AssignmentQuestion[];
  onBack: () => void;
}

export function SubmissionView({ assignment, submission, questions, onBack }: SubmissionViewProps) {
  const getStatusColor = () => {
    switch (submission.status) {
      case 'submitted': return 'bg-green-100 text-green-800';
      case 'auto_submitted': return 'bg-orange-100 text-orange-800';
      case 'graded': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Button variant="ghost" onClick={onBack} className="gap-2">
        <ArrowLeft className="h-4 w-4" />Back to Assignments
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>{assignment.title}</CardTitle>
              <CardDescription>{assignment.subject} • {assignment.teacher_name}</CardDescription>
            </div>
            <Badge className={getStatusColor()}>
              {submission.status === 'auto_submitted' ? 'Auto-Submitted' : submission.status.charAt(0).toUpperCase() + submission.status.slice(1)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold">{submission.total_score != null ? `${submission.total_score}/${assignment.total_marks}` : '-'}</div>
              <div className="text-xs text-muted-foreground">Score</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold">{questions.length}</div>
              <div className="text-xs text-muted-foreground">Questions</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold">{assignment.total_marks}</div>
              <div className="text-xs text-muted-foreground">Total Marks</div>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <div className="text-2xl font-bold">{assignment.duration_minutes}m</div>
              <div className="text-xs text-muted-foreground">Duration</div>
            </div>
          </div>

          {submission.is_late && (
            <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm mb-4">
              Late submission — {assignment.late_penalty_percent}% penalty applied
            </div>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>Started: {format(new Date(submission.started_at), 'MMM dd, yyyy HH:mm')}</span>
            </div>
            {submission.submitted_at && (
              <div className="flex items-center gap-1">
                <CheckCircle className="h-4 w-4" />
                <span>Submitted: {format(new Date(submission.submitted_at), 'MMM dd, yyyy HH:mm')}</span>
              </div>
            )}
          </div>

          {submission.feedback && (
            <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/20">
              <h4 className="font-medium mb-2">Teacher Feedback</h4>
              <p className="text-sm">{submission.feedback}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Questions Review */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Your Answers</h3>

        {questions.map((question, index) => {
          const studentAnswer = submission.answers.find(a => a.questionId === question.id);
          const isCorrect = question.correct_answer && studentAnswer?.answer === question.correct_answer;
          const showCorrectness = submission.status === 'graded' && question.correct_answer;

          return (
            <Card key={question.id} className={showCorrectness ? (isCorrect ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-red-500') : ''}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <Badge variant="outline">Question {index + 1}</Badge>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{question.marks} mk</Badge>
                    {showCorrectness && (
                      isCorrect ? <CheckCircle className="h-5 w-5 text-green-500" /> : <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                </div>
                <CardTitle className="text-base mt-2">{question.question_text}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="p-3 bg-muted rounded-lg">
                    <span className="text-xs text-muted-foreground block mb-1">Your Answer:</span>
                    <span className={showCorrectness && !isCorrect ? 'text-red-600' : ''}>
                      {studentAnswer?.answer || <span className="text-muted-foreground italic">No answer provided</span>}
                    </span>
                  </div>
                  {showCorrectness && !isCorrect && question.correct_answer && (
                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <span className="text-xs text-green-700 block mb-1">Correct Answer:</span>
                      <span className="text-green-700">{question.correct_answer}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
