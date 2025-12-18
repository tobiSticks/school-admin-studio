import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, CheckCircle, XCircle, Award, Clock, FileText } from 'lucide-react';
import { useCBT } from '../contexts/CBTContext';
import { CBTExam, CBTSubmission } from '../types';
import { format } from 'date-fns';

interface ExamResultsProps {
  exam: CBTExam;
  submission: CBTSubmission;
  onBack: () => void;
}

export function ExamResults({ exam, submission, onBack }: ExamResultsProps) {
  const getGradeColor = (grade: string) => {
    const colors: Record<string, string> = {
      'A': 'text-green-600 bg-green-500/10',
      'B': 'text-blue-600 bg-blue-500/10',
      'C': 'text-yellow-600 bg-yellow-500/10',
      'D': 'text-orange-600 bg-orange-500/10',
      'E': 'text-red-400 bg-red-400/10',
      'F': 'text-red-600 bg-red-600/10',
    };
    return colors[grade] || 'text-muted-foreground bg-muted';
  };

  const objectiveQuestions = exam.questions.filter(q => q.type === 'objective');
  const theoryQuestions = exam.questions.filter(q => q.type === 'theory');

  const objectiveCorrect = objectiveQuestions.filter(q => {
    const answer = submission.answers.find(a => a.questionId === q.id);
    return answer?.answer === q.correctAnswer;
  }).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Exams
        </Button>
      </div>

      {/* Result Summary */}
      <Card className="overflow-hidden">
        <div className={`h-2 ${submission.percentage && submission.percentage >= exam.passingScore ? 'bg-green-500' : 'bg-red-500'}`} />
        <CardContent className="pt-6">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold mb-2">{exam.title}</h2>
            <p className="text-muted-foreground">{exam.subject} • {exam.class}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <Award className="h-8 w-8 mx-auto mb-2 text-primary" />
              <div className={`text-4xl font-bold ${getGradeColor(submission.grade || 'F')} rounded-lg py-1`}>
                {submission.grade || '-'}
              </div>
              <p className="text-sm text-muted-foreground mt-1">Grade</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <FileText className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <p className="text-4xl font-bold">{submission.totalScore || 0}</p>
              <p className="text-sm text-muted-foreground">/ {exam.totalPoints}</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="text-4xl font-bold">{submission.percentage || 0}%</p>
              <p className="text-sm text-muted-foreground">Percentage</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <Clock className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <p className="text-2xl font-bold">
                {submission.submittedAt && submission.startedAt
                  ? `${Math.round((new Date(submission.submittedAt).getTime() - new Date(submission.startedAt).getTime()) / 60000)} min`
                  : '-'}
              </p>
              <p className="text-sm text-muted-foreground">Time Taken</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Objective Score</p>
              <p className="text-xl font-bold">
                {submission.objectiveScore || 0} / {objectiveQuestions.reduce((s, q) => s + q.points, 0)}
              </p>
              <p className="text-sm text-muted-foreground">
                ({objectiveCorrect} / {objectiveQuestions.length} correct)
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">Theory Score</p>
              <p className="text-xl font-bold">
                {submission.theoryScore || 0} / {theoryQuestions.reduce((s, q) => s + q.points, 0)}
              </p>
            </div>
          </div>

          {submission.feedback && (
            <div className="mt-6 p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <p className="font-semibold mb-2">Teacher's Feedback</p>
              <p className="text-muted-foreground">{submission.feedback}</p>
            </div>
          )}

          <div className="mt-4 text-sm text-muted-foreground text-center">
            <p>Submitted: {submission.submittedAt ? format(new Date(submission.submittedAt), 'MMMM dd, yyyy HH:mm') : '-'}</p>
            {submission.status === 'auto_submitted' && (
              <Badge variant="outline" className="mt-2 bg-yellow-500/10 text-yellow-600">Auto-submitted (Time Expired)</Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Answer Review */}
      {exam.allowReview && (
        <Card>
          <CardHeader>
            <CardTitle>Answer Review</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px] pr-4">
              <div className="space-y-4">
                {/* Objective Questions */}
                {objectiveQuestions.length > 0 && (
                  <>
                    <h3 className="font-semibold text-lg">Objective Questions</h3>
                    {objectiveQuestions.map((q, idx) => {
                      const studentAnswer = submission.answers.find(a => a.questionId === q.id)?.answer;
                      const isCorrect = studentAnswer === q.correctAnswer;
                      
                      return (
                        <div key={q.id} className={`p-4 rounded-lg border ${isCorrect ? 'bg-green-500/5 border-green-500/30' : 'bg-red-500/5 border-red-500/30'}`}>
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <Badge variant="outline" className="mb-2">Question {idx + 1}</Badge>
                              <p className="font-medium">{q.question}</p>
                            </div>
                            {isCorrect ? (
                              <CheckCircle className="h-6 w-6 text-green-500 flex-shrink-0" />
                            ) : (
                              <XCircle className="h-6 w-6 text-red-500 flex-shrink-0" />
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-3">
                            {(['A', 'B', 'C', 'D', 'E'] as const).map((opt) => {
                              const optionValue = q[`option${opt}` as keyof typeof q] as string;
                              if (!optionValue) return null;
                              
                              const isStudentAnswer = studentAnswer === opt;
                              const isCorrectAnswer = q.correctAnswer === opt;
                              
                              return (
                                <div
                                  key={opt}
                                  className={`flex items-center gap-2 p-2 rounded ${
                                    isCorrectAnswer
                                      ? 'bg-green-500/20 border border-green-500/50'
                                      : isStudentAnswer && !isCorrect
                                      ? 'bg-red-500/20 border border-red-500/50'
                                      : 'bg-muted/50'
                                  }`}
                                >
                                  <span className="font-semibold w-6">{opt}.</span>
                                  <span className="flex-1">{optionValue}</span>
                                  {isCorrectAnswer && <CheckCircle className="h-4 w-4 text-green-500" />}
                                  {isStudentAnswer && !isCorrect && <XCircle className="h-4 w-4 text-red-500" />}
                                </div>
                              );
                            })}
                          </div>
                          
                          <div className="text-sm">
                            <span className="text-muted-foreground">Your Answer: </span>
                            <span className={isCorrect ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                              {studentAnswer || 'Not answered'}
                            </span>
                            <span className="text-muted-foreground"> • {q.points} points</span>
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}

                {objectiveQuestions.length > 0 && theoryQuestions.length > 0 && (
                  <Separator className="my-6" />
                )}

                {/* Theory Questions */}
                {theoryQuestions.length > 0 && (
                  <>
                    <h3 className="font-semibold text-lg">Theory Questions</h3>
                    {theoryQuestions.map((q, idx) => {
                      const studentAnswer = submission.answers.find(a => a.questionId === q.id)?.answer;
                      
                      return (
                        <div key={q.id} className="p-4 rounded-lg border bg-card">
                          <Badge variant="outline" className="mb-2">Question {objectiveQuestions.length + idx + 1}</Badge>
                          <p className="font-medium mb-3">{q.question}</p>
                          <div className="bg-muted/50 p-3 rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1">Your Answer:</p>
                            <p className="whitespace-pre-wrap">{studentAnswer || 'Not answered'}</p>
                          </div>
                          <p className="text-sm text-muted-foreground mt-2">{q.points} points</p>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
