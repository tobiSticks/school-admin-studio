import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Eye, CheckCircle, Clock, Users, AlertTriangle, Download } from 'lucide-react';
import { format } from 'date-fns';
import { Assignment, AssignmentSubmission, AssignmentQuestion, StudentAnswer } from '../types';
import { useAssignmentSubmissions, useAssignmentQuestions, gradeSubmission } from '../hooks/useAssignments';
import { supabase } from '@/integrations/supabase/client';
import * as XLSX from 'xlsx';

interface TeacherSubmissionsListProps {
  assignment: Assignment;
  onBack: () => void;
}

export function TeacherSubmissionsList({ assignment, onBack }: TeacherSubmissionsListProps) {
  const { submissions, loading, refetch } = useAssignmentSubmissions(assignment.id);
  const { questions } = useAssignmentQuestions(assignment.id);
  const [selectedSubmission, setSelectedSubmission] = useState<AssignmentSubmission | null>(null);
  const [gradeDialogOpen, setGradeDialogOpen] = useState(false);
  const [manualScore, setManualScore] = useState('');
  const [feedback, setFeedback] = useState('');
  const [grading, setGrading] = useState(false);

  const theoryQuestions = questions.filter(q => q.question_type === 'theory');
  const totalTheoryMarks = theoryQuestions.reduce((sum, q) => sum + q.marks, 0);

  const handleGrade = async () => {
    if (!selectedSubmission) return;
    setGrading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase.from('profiles').select('full_name').eq('user_id', user!.id).maybeSingle();

      await gradeSubmission(
        selectedSubmission.id,
        Number(manualScore) || 0,
        selectedSubmission.auto_score || 0,
        feedback,
        user!.id,
        profile?.full_name || 'Teacher',
        selectedSubmission.is_late,
        assignment.late_penalty_percent
      );
      toast.success('Submission graded!');
      setGradeDialogOpen(false);
      refetch();
    } catch (err: any) {
      toast.error('Failed to grade: ' + err.message);
    }
    setGrading(false);
  };

  const openGradeDialog = (submission: AssignmentSubmission) => {
    setSelectedSubmission(submission);
    setManualScore(submission.manual_score?.toString() || '');
    setFeedback(submission.feedback || '');
    setGradeDialogOpen(true);
  };

  const handleExportExcel = () => {
    const data = submissions.map(sub => ({
      'Student Name': sub.student_name,
      'Class': sub.student_class,
      'Status': sub.status,
      'Auto Score': sub.auto_score ?? '',
      'Manual Score': sub.manual_score ?? '',
      'Total Score': sub.total_score != null ? `${sub.total_score}/${assignment.total_marks}` : '',
      'Late': sub.is_late ? 'Yes' : 'No',
      'Submitted At': sub.submitted_at ? format(new Date(sub.submitted_at), 'MMM dd, yyyy HH:mm') : '-',
      'Feedback': sub.feedback || '',
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Submissions');
    XLSX.writeFile(wb, `${assignment.title} - Grades.xlsx`);
    toast.success('Grades exported to Excel.');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted': return <Badge className="bg-blue-100 text-blue-800">Pending Review</Badge>;
      case 'auto_submitted': return <Badge className="bg-orange-100 text-orange-800">Auto-Submitted</Badge>;
      case 'graded': return <Badge className="bg-green-100 text-green-800">Graded</Badge>;
      case 'in_progress': return <Badge className="bg-yellow-100 text-yellow-800">In Progress</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  const pendingCount = submissions.filter(s => s.status === 'submitted' || s.status === 'auto_submitted').length;
  const gradedCount = submissions.filter(s => s.status === 'graded').length;
  const gradedSubs = submissions.filter(s => s.status === 'graded' && s.total_score != null);
  const avgScore = gradedSubs.length > 0 ? Math.round(gradedSubs.reduce((s, sub) => s + (sub.total_score || 0), 0) / gradedSubs.length) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{assignment.title}</h1>
          <p className="text-muted-foreground">{assignment.subject} • {assignment.class_level} • <span className="capitalize">{assignment.category}</span></p>
        </div>
        <div className="flex gap-2">
          {submissions.length > 0 && (
            <Button variant="outline" onClick={handleExportExcel} className="gap-2">
              <Download className="h-4 w-4" />Export to Excel
            </Button>
          )}
          <Button variant="outline" onClick={onBack}>Back</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card><CardContent className="pt-4 flex items-center gap-3"><div className="p-2 bg-primary/10 rounded-lg"><Users className="h-5 w-5 text-primary" /></div><div><div className="text-2xl font-bold">{submissions.length}</div><div className="text-xs text-muted-foreground">Total Submissions</div></div></CardContent></Card>
        <Card><CardContent className="pt-4 flex items-center gap-3"><div className="p-2 bg-blue-100 rounded-lg"><Clock className="h-5 w-5 text-blue-600" /></div><div><div className="text-2xl font-bold">{pendingCount}</div><div className="text-xs text-muted-foreground">Pending Review</div></div></CardContent></Card>
        <Card><CardContent className="pt-4 flex items-center gap-3"><div className="p-2 bg-green-100 rounded-lg"><CheckCircle className="h-5 w-5 text-green-600" /></div><div><div className="text-2xl font-bold">{gradedCount}</div><div className="text-xs text-muted-foreground">Graded</div></div></CardContent></Card>
        <Card><CardContent className="pt-4 flex items-center gap-3"><div className="p-2 bg-purple-100 rounded-lg"><Eye className="h-5 w-5 text-purple-600" /></div><div><div className="text-2xl font-bold">{avgScore != null ? `${avgScore}/${assignment.total_marks}` : '-'}</div><div className="text-xs text-muted-foreground">Avg Score</div></div></CardContent></Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Student Submissions</CardTitle>
          <CardDescription>Review and grade student submissions</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? <p className="text-center py-8 text-muted-foreground">Loading...</p> : submissions.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No submissions yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Late</TableHead>
                  <TableHead>Auto Score</TableHead>
                  <TableHead>Total Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map(sub => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium">{sub.student_name}</TableCell>
                    <TableCell>{sub.student_class}</TableCell>
                    <TableCell>{sub.submitted_at ? format(new Date(sub.submitted_at), 'MMM dd, HH:mm') : '-'}</TableCell>
                    <TableCell>{sub.is_late ? <Badge variant="destructive" className="text-xs">Late</Badge> : '-'}</TableCell>
                    <TableCell>{sub.auto_score != null ? sub.auto_score : '-'}</TableCell>
                    <TableCell>{sub.total_score != null ? `${sub.total_score}/${assignment.total_marks}` : '-'}</TableCell>
                    <TableCell>{getStatusBadge(sub.status)}</TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline" onClick={() => openGradeDialog(sub)}>
                        {sub.status === 'graded' ? 'Edit' : 'Grade'}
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Grade Submission</DialogTitle>
            <DialogDescription>{selectedSubmission?.student_name} • {assignment.title}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Answers</h4>
              <div className="p-3 bg-muted rounded-lg text-sm space-y-2">
                {questions.map((q, i) => {
                  const studentAns = selectedSubmission?.answers.find(a => a.questionId === q.id);
                  const isAutoGraded = q.question_type === 'objective' || (q.question_type === 'fill_in_gap' && q.correct_answer);
                  const isCorrect = isAutoGraded && q.correct_answer &&
                    (q.question_type === 'objective'
                      ? studentAns?.answer === q.correct_answer
                      : studentAns?.answer?.trim().toLowerCase() === q.correct_answer?.trim().toLowerCase());
                  return (
                    <div key={q.id} className="pb-2 border-b last:border-0">
                      <div className="flex items-center gap-2">
                        <strong>Q{i + 1}</strong>
                        <Badge variant="outline" className="text-xs">{q.question_type} • {q.marks}mk</Badge>
                        {isAutoGraded && studentAns?.answer && (
                          isCorrect
                            ? <span className="text-green-600 text-xs">✓ Correct</span>
                            : <span className="text-red-600 text-xs">✗ (Ans: {q.correct_answer})</span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{q.question_text}</p>
                      <p className="mt-1">{studentAns?.answer || <em className="text-muted-foreground">No answer</em>}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {selectedSubmission?.auto_score != null && (
              <div className="p-3 bg-green-50 rounded-lg text-sm">
                <strong>Auto-graded score (objectives + fill-in-gap):</strong> {selectedSubmission.auto_score} marks
              </div>
            )}

            {selectedSubmission?.is_late && (
              <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-lg text-sm text-destructive">
                <AlertTriangle className="h-4 w-4" />
                Late submission — {assignment.late_penalty_percent}% penalty applies
              </div>
            )}

            {theoryQuestions.length > 0 && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Theory/Essay Score (out of {totalTheoryMarks})</label>
                <Input type="number" min={0} max={totalTheoryMarks} value={manualScore} onChange={(e) => setManualScore(e.target.value)} placeholder={`0 - ${totalTheoryMarks}`} />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">Feedback</label>
              <Textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Provide feedback..." />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setGradeDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleGrade} disabled={grading}>{grading ? 'Saving...' : 'Save Grade'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
