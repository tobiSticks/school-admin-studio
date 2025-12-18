import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { ArrowLeft, Search, Eye, CheckCircle, XCircle, Clock, Award, FileText } from 'lucide-react';
import { useCBT } from '../contexts/CBTContext';
import { CBTExam, CBTSubmission, CBTQuestion } from '../types';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface SubmissionsListProps {
  exam: CBTExam;
  onBack: () => void;
}

export function SubmissionsList({ exam, onBack }: SubmissionsListProps) {
  const { getSubmissionsForExam, gradeTheoryQuestion, finalizeGrading } = useCBT();
  const submissions = getSubmissionsForExam(exam.id);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState<CBTSubmission | null>(null);
  const [theoryScores, setTheoryScores] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState('');

  const filteredSubmissions = submissions.filter(s =>
    s.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.admissionNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return <Badge variant="outline" className="bg-blue-500/10 text-blue-600">Submitted</Badge>;
      case 'auto_submitted':
        return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-600">Auto Submitted</Badge>;
      case 'graded':
        return <Badge variant="outline" className="bg-green-500/10 text-green-600">Graded</Badge>;
      case 'in_progress':
        return <Badge variant="outline" className="bg-orange-500/10 text-orange-600">In Progress</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getGradeBadge = (grade: string) => {
    const colors: Record<string, string> = {
      'A': 'bg-green-500 text-white',
      'B': 'bg-blue-500 text-white',
      'C': 'bg-yellow-500 text-white',
      'D': 'bg-orange-500 text-white',
      'E': 'bg-red-400 text-white',
      'F': 'bg-red-600 text-white',
    };
    return <Badge className={colors[grade] || 'bg-muted'}>{grade}</Badge>;
  };

  const handleGradeSubmission = () => {
    if (!selectedSubmission) return;
    
    // Apply theory scores
    Object.entries(theoryScores).forEach(([questionId, score]) => {
      gradeTheoryQuestion(selectedSubmission.id, questionId, score);
    });
    
    // Finalize grading
    finalizeGrading(selectedSubmission.id, feedback);
    
    toast.success('Submission graded successfully!');
    setSelectedSubmission(null);
    setTheoryScores({});
    setFeedback('');
  };

  const theoryQuestions = exam.questions.filter(q => q.type === 'theory');
  const objectiveQuestions = exam.questions.filter(q => q.type === 'objective');

  const calculateTotalTheoryScore = () => {
    return Object.values(theoryScores).reduce((sum, score) => sum + score, 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
        <div className="flex-1">
          <h2 className="text-2xl font-bold">{exam.title}</h2>
          <p className="text-muted-foreground">{exam.subject} • {exam.class}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <p className="text-2xl font-bold">{submissions.length}</p>
                <p className="text-xs text-muted-foreground">Total Submissions</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{submissions.filter(s => s.status === 'graded').length}</p>
                <p className="text-xs text-muted-foreground">Graded</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">{submissions.filter(s => ['submitted', 'auto_submitted'].includes(s.status)).length}</p>
                <p className="text-xs text-muted-foreground">Pending Review</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <Award className="h-8 w-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">
                  {submissions.filter(s => s.percentage).length > 0
                    ? `${Math.round(submissions.filter(s => s.percentage).reduce((a, s) => a + (s.percentage || 0), 0) / submissions.filter(s => s.percentage).length)}%`
                    : '-'}
                </p>
                <p className="text-xs text-muted-foreground">Average Score</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Student Submissions</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Admission No.</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted At</TableHead>
                  <TableHead>Objective</TableHead>
                  <TableHead>Theory</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubmissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No submissions found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubmissions.map((submission) => (
                    <TableRow key={submission.id}>
                      <TableCell className="font-medium">{submission.studentName}</TableCell>
                      <TableCell>{submission.admissionNumber}</TableCell>
                      <TableCell>{getStatusBadge(submission.status)}</TableCell>
                      <TableCell>
                        {submission.submittedAt 
                          ? format(new Date(submission.submittedAt), 'MMM dd, HH:mm')
                          : '-'}
                      </TableCell>
                      <TableCell>{submission.objectiveScore ?? '-'}</TableCell>
                      <TableCell>{submission.theoryScore ?? '-'}</TableCell>
                      <TableCell className="font-bold">{submission.totalScore ?? '-'}</TableCell>
                      <TableCell>{submission.grade ? getGradeBadge(submission.grade) : '-'}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedSubmission(submission);
                            setTheoryScores({});
                            setFeedback(submission.feedback || '');
                          }}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          {submission.status === 'graded' ? 'View' : 'Grade'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Grading Dialog */}
      <Dialog open={!!selectedSubmission} onOpenChange={() => setSelectedSubmission(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>
              {selectedSubmission?.status === 'graded' ? 'View' : 'Grade'} Submission - {selectedSubmission?.studentName}
            </DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-6">
              {/* Objective Questions Review */}
              {objectiveQuestions.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Objective Questions (Auto-graded)</h3>
                  <div className="space-y-3">
                    {objectiveQuestions.map((q, idx) => {
                      const studentAnswer = selectedSubmission?.answers.find(a => a.questionId === q.id)?.answer;
                      const isCorrect = studentAnswer === q.correctAnswer;
                      
                      return (
                        <div key={q.id} className="p-3 rounded-lg border bg-card">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="text-sm text-muted-foreground mb-1">Question {idx + 1} ({q.points} pts)</p>
                              <p className="mb-2">{q.question}</p>
                              <p className="text-sm">
                                Student's Answer: <span className={isCorrect ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                                  {studentAnswer || 'Not answered'}
                                </span>
                                {!isCorrect && q.correctAnswer && (
                                  <span className="text-muted-foreground"> (Correct: {q.correctAnswer})</span>
                                )}
                              </p>
                            </div>
                            {isCorrect ? (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            ) : (
                              <XCircle className="h-5 w-5 text-red-500" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Objective Score: {selectedSubmission?.objectiveScore ?? 0} / {objectiveQuestions.reduce((s, q) => s + q.points, 0)}
                  </p>
                </div>
              )}

              {/* Theory Questions */}
              {theoryQuestions.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Theory Questions (Manual Grading Required)</h3>
                  <div className="space-y-4">
                    {theoryQuestions.map((q, idx) => {
                      const studentAnswer = selectedSubmission?.answers.find(a => a.questionId === q.id)?.answer;
                      
                      return (
                        <div key={q.id} className="p-4 rounded-lg border bg-card">
                          <p className="text-sm text-muted-foreground mb-1">Question {objectiveQuestions.length + idx + 1} ({q.points} pts)</p>
                          <p className="mb-3 font-medium">{q.question}</p>
                          <div className="bg-muted/50 p-3 rounded-lg mb-3">
                            <p className="text-sm text-muted-foreground mb-1">Student's Answer:</p>
                            <p className="whitespace-pre-wrap">{studentAnswer || 'Not answered'}</p>
                          </div>
                          {selectedSubmission?.status !== 'graded' && (
                            <div className="flex items-center gap-3">
                              <span className="text-sm">Score:</span>
                              <Input
                                type="number"
                                min={0}
                                max={q.points}
                                value={theoryScores[q.id] ?? ''}
                                onChange={(e) => setTheoryScores(prev => ({
                                  ...prev,
                                  [q.id]: Math.min(q.points, Math.max(0, parseInt(e.target.value) || 0))
                                }))}
                                className="w-20"
                              />
                              <span className="text-sm text-muted-foreground">/ {q.points}</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {selectedSubmission?.status !== 'graded' && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Theory Score: {calculateTotalTheoryScore()} / {theoryQuestions.reduce((s, q) => s + q.points, 0)}
                    </p>
                  )}
                </div>
              )}

              {/* Feedback */}
              <div>
                <h3 className="font-semibold mb-2">Feedback</h3>
                {selectedSubmission?.status !== 'graded' ? (
                  <Textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Enter feedback for the student..."
                    rows={3}
                  />
                ) : (
                  <p className="p-3 bg-muted/50 rounded-lg">{selectedSubmission?.feedback || 'No feedback provided'}</p>
                )}
              </div>
            </div>
          </ScrollArea>

          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setSelectedSubmission(null)}>
              Close
            </Button>
            {selectedSubmission?.status !== 'graded' && (
              <Button onClick={handleGradeSubmission}>
                Complete Grading
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
