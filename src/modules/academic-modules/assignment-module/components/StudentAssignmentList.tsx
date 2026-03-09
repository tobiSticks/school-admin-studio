import { useAssignment } from '../contexts/AssignmentContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Clock, BookOpen, CheckCircle, Play, Eye, Search, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Assignment, AssignmentSubmission, StudentAnswer } from '../types';
import { useAssignmentQuestions } from '../hooks/useAssignments';

interface StudentAssignmentListProps {
  onStartAssignment: (assignmentId: string) => void;
  onViewSubmission: (assignmentId: string) => void;
}

export function StudentAssignmentList({ onStartAssignment, onViewSubmission }: StudentAssignmentListProps) {
  const { assignments, schoolId } = useAssignment();
  const [userId, setUserId] = useState<string>('');
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmAssignment, setConfirmAssignment] = useState<Assignment | null>(null);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        const { data } = await supabase
          .from('assignment_submissions')
          .select('*')
          .eq('student_id', user.id);
        if (data) {
          setSubmissions(data.map(s => ({
            ...s,
            status: s.status as any,
            answers: (s.answers as unknown as StudentAnswer[]) || [],
            attachment_urls: (s.attachment_urls as unknown as string[]) || [],
          })));
        }
      }
    })();
  }, []);

  const publishedAssignments = assignments
    .filter(a => a.status === 'published')
    .filter(a => !searchQuery || a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.subject.toLowerCase().includes(searchQuery.toLowerCase()));

  const getSubmission = (assignmentId: string) => submissions.find(s => s.assignment_id === assignmentId);

  const getStatusBadge = (assignmentId: string) => {
    const submission = getSubmission(assignmentId);
    if (!submission) return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Not Started</Badge>;
    switch (submission.status) {
      case 'in_progress': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">In Progress</Badge>;
      case 'submitted': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Submitted</Badge>;
      case 'auto_submitted': return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Auto-Submitted</Badge>;
      case 'graded': return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Graded: {submission.total_score}/{assignments.find(a => a.id === assignmentId)?.total_marks}</Badge>;
      default: return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const handleStartClick = (assignment: Assignment) => {
    const submission = getSubmission(assignment.id);
    if (submission && submission.status === 'in_progress') {
      // Already started, go directly
      onStartAssignment(assignment.id);
    } else {
      // Show confirmation dialog
      setConfirmAssignment(assignment);
    }
  };

  const handleConfirmStart = () => {
    if (confirmAssignment) {
      onStartAssignment(confirmAssignment.id);
      setConfirmAssignment(null);
    }
  };

  const getActionButton = (assignment: Assignment) => {
    const submission = getSubmission(assignment.id);
    if (!submission) {
      return <Button onClick={() => handleStartClick(assignment)} className="gap-2"><Play className="h-4 w-4" />Start</Button>;
    }
    if (submission.status === 'in_progress') {
      return <Button onClick={() => handleStartClick(assignment)} className="gap-2"><Play className="h-4 w-4" />Continue</Button>;
    }
    return <Button variant="outline" onClick={() => onViewSubmission(assignment.id)} className="gap-2"><Eye className="h-4 w-4" />View</Button>;
  };

  if (publishedAssignments.length === 0 && !searchQuery) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No assignments available.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search assignments by title or subject..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid gap-4">
        {publishedAssignments.map(assignment => (
          <Card key={assignment.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{assignment.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    <span>{assignment.subject}</span>
                    <span>•</span>
                    <span>{assignment.teacher_name}</span>
                    <Badge variant="outline" className="ml-2 capitalize">{assignment.category}</Badge>
                  </CardDescription>
                </div>
                {getStatusBadge(assignment.id)}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{assignment.description}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1"><Clock className="h-4 w-4" /><span>{assignment.duration_minutes} min</span></div>
                <div className="flex items-center gap-1"><CheckCircle className="h-4 w-4" /><span>{assignment.total_marks} marks</span></div>
                <div className="ml-auto text-right">
                  <span className="text-xs">Due: {format(new Date(assignment.due_date), 'MMM dd, yyyy')}</span>
                </div>
              </div>
              <div className="flex justify-end">{getActionButton(assignment)}</div>
            </CardContent>
          </Card>
        ))}
        {publishedAssignments.length === 0 && searchQuery && (
          <p className="text-center py-8 text-muted-foreground">No assignments match your search.</p>
        )}
      </div>

      {/* Pre-Start Confirmation Dialog */}
      <Dialog open={!!confirmAssignment} onOpenChange={(open) => !open && setConfirmAssignment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              Ready to Begin?
            </DialogTitle>
            <DialogDescription>
              Please review the assignment details before starting.
            </DialogDescription>
          </DialogHeader>
          {confirmAssignment && (
            <div className="space-y-3">
              <div className="rounded-lg border p-4 space-y-2 text-sm">
                <p><strong>Title:</strong> {confirmAssignment.title}</p>
                <p><strong>Subject:</strong> {confirmAssignment.subject}</p>
                <p><strong>Duration:</strong> {confirmAssignment.duration_minutes} minutes</p>
                <p><strong>Total Marks:</strong> {confirmAssignment.total_marks}</p>
                <p><strong>Due:</strong> {format(new Date(confirmAssignment.due_date), 'MMM dd, yyyy')}</p>
                {confirmAssignment.allow_late_submission && (
                  <p className="text-yellow-600">Late penalty: {confirmAssignment.late_penalty_percent}%</p>
                )}
              </div>
              {confirmAssignment.instructions && (
                <div className="rounded-lg bg-muted p-3 text-sm">
                  <p className="font-medium mb-1">Instructions:</p>
                  <p className="text-muted-foreground">{confirmAssignment.instructions}</p>
                </div>
              )}
              <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-lg text-sm text-destructive">
                <Clock className="h-4 w-4" />
                <span>The timer starts immediately once you click "Begin". Your answers auto-save every 30 seconds. If time runs out, your work is submitted automatically.</span>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmAssignment(null)}>Cancel</Button>
            <Button onClick={handleConfirmStart}>Begin Assignment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
