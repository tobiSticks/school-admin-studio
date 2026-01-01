import { useState } from 'react';
import { useAssignment } from '../contexts/AssignmentContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Eye, CheckCircle, Clock, Users } from 'lucide-react';
import { format } from 'date-fns';
import { Assignment, Submission } from '../types';

interface TeacherSubmissionsListProps {
  assignment: Assignment;
  onBack: () => void;
}

export function TeacherSubmissionsList({ assignment, onBack }: TeacherSubmissionsListProps) {
  const { submissions, gradeSubmission } = useAssignment();
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [gradeDialogOpen, setGradeDialogOpen] = useState(false);
  const [score, setScore] = useState('');
  const [feedback, setFeedback] = useState('');

  const assignmentSubmissions = submissions.filter(s => s.assignmentId === assignment.id);

  const handleGrade = () => {
    if (!selectedSubmission || !score) return;
    
    gradeSubmission(selectedSubmission.id, Number(score), feedback);
    toast.success('Submission graded successfully!');
    setGradeDialogOpen(false);
    setSelectedSubmission(null);
    setScore('');
    setFeedback('');
  };

  const openGradeDialog = (submission: Submission) => {
    setSelectedSubmission(submission);
    setScore(submission.score?.toString() || '');
    setFeedback(submission.feedback || '');
    setGradeDialogOpen(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return <Badge className="bg-blue-100 text-blue-800">Pending Review</Badge>;
      case 'auto_submitted':
        return <Badge className="bg-orange-100 text-orange-800">Auto-Submitted</Badge>;
      case 'graded':
        return <Badge className="bg-green-100 text-green-800">Graded</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{assignment.title}</h1>
          <p className="text-muted-foreground">{assignment.subject} • {assignment.class}</p>
        </div>
        <Button variant="outline" onClick={onBack}>Back</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{assignmentSubmissions.length}</div>
                <div className="text-xs text-muted-foreground">Total Submissions</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {assignmentSubmissions.filter(s => s.status === 'submitted' || s.status === 'auto_submitted').length}
                </div>
                <div className="text-xs text-muted-foreground">Pending Review</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {assignmentSubmissions.filter(s => s.status === 'graded').length}
                </div>
                <div className="text-xs text-muted-foreground">Graded</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Eye className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">
                  {assignmentSubmissions.filter(s => s.status === 'graded' && s.score !== undefined).length > 0
                    ? Math.round(
                        assignmentSubmissions
                          .filter(s => s.status === 'graded' && s.score !== undefined)
                          .reduce((sum, s) => sum + (s.score || 0), 0) /
                        assignmentSubmissions.filter(s => s.status === 'graded' && s.score !== undefined).length
                      )
                    : '-'}%
                </div>
                <div className="text-xs text-muted-foreground">Avg Score</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Submissions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Student Submissions</CardTitle>
          <CardDescription>Review and grade student submissions</CardDescription>
        </CardHeader>
        <CardContent>
          {assignmentSubmissions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No submissions yet for this assignment.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Submitted At</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignmentSubmissions.map(submission => (
                  <TableRow key={submission.id}>
                    <TableCell className="font-medium">{submission.studentName}</TableCell>
                    <TableCell>{submission.studentClass}</TableCell>
                    <TableCell>
                      {submission.submittedAt
                        ? format(new Date(submission.submittedAt), 'MMM dd, HH:mm')
                        : '-'}
                    </TableCell>
                    <TableCell>{getStatusBadge(submission.status)}</TableCell>
                    <TableCell>
                      {submission.score !== undefined ? `${submission.score}%` : '-'}
                    </TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline" onClick={() => openGradeDialog(submission)}>
                        {submission.status === 'graded' ? 'Edit Grade' : 'Grade'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Grade Dialog */}
      <Dialog open={gradeDialogOpen} onOpenChange={setGradeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Grade Submission</DialogTitle>
            <DialogDescription>
              {selectedSubmission?.studentName} • {assignment.title}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Answers Summary</label>
              <div className="p-3 bg-muted rounded-lg max-h-40 overflow-y-auto text-sm">
                {selectedSubmission?.answers.map((ans, i) => {
                  const question = assignment.questions.find(q => q.id === ans.questionId);
                  return (
                    <div key={ans.questionId} className="mb-2">
                      <strong>Q{i + 1}:</strong> {ans.answer || <span className="text-muted-foreground italic">No answer</span>}
                      {question?.correctAnswer && (
                        <span className={ans.answer === question.correctAnswer ? 'text-green-600 ml-2' : 'text-red-600 ml-2'}>
                          {ans.answer === question.correctAnswer ? '✓' : `✗ (Correct: ${question.correctAnswer})`}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Score (%)</label>
              <Input
                type="number"
                min={0}
                max={100}
                value={score}
                onChange={(e) => setScore(e.target.value)}
                placeholder="Enter score (0-100)"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Feedback (Optional)</label>
              <Textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Provide feedback to the student..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setGradeDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleGrade}>Save Grade</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
