import { useAssignment } from '../contexts/AssignmentContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, BookOpen, CheckCircle, Play, Eye } from 'lucide-react';
import { format } from 'date-fns';

interface StudentAssignmentListProps {
  onStartAssignment: (assignmentId: string) => void;
  onViewSubmission: (assignmentId: string) => void;
}

export function StudentAssignmentList({ onStartAssignment, onViewSubmission }: StudentAssignmentListProps) {
  const { getAssignmentsForClass, getStudentSubmission, currentUserClass, currentUserId } = useAssignment();
  
  const assignments = getAssignmentsForClass(currentUserClass);

  const getStatusBadge = (assignmentId: string) => {
    const submission = getStudentSubmission(assignmentId, currentUserId);
    
    if (!submission) {
      return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Not Started</Badge>;
    }
    
    switch (submission.status) {
      case 'in_progress':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">In Progress</Badge>;
      case 'submitted':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Submitted</Badge>;
      case 'auto_submitted':
        return <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">Auto-Submitted</Badge>;
      case 'graded':
        return <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Graded: {submission.score}%</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getActionButton = (assignmentId: string) => {
    const submission = getStudentSubmission(assignmentId, currentUserId);
    
    if (!submission) {
      return (
        <Button onClick={() => onStartAssignment(assignmentId)} className="gap-2">
          <Play className="h-4 w-4" />
          Start Assignment
        </Button>
      );
    }
    
    if (submission.status === 'in_progress') {
      return (
        <Button onClick={() => onStartAssignment(assignmentId)} className="gap-2">
          <Play className="h-4 w-4" />
          Continue
        </Button>
      );
    }
    
    return (
      <Button variant="outline" onClick={() => onViewSubmission(assignmentId)} className="gap-2">
        <Eye className="h-4 w-4" />
        View Submission
      </Button>
    );
  };

  if (assignments.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No assignments available for your class.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">My Assignments</h2>
        <Badge variant="secondary">{currentUserClass}</Badge>
      </div>
      
      <div className="grid gap-4">
        {assignments.map(assignment => (
          <Card key={assignment.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{assignment.title}</CardTitle>
                  <CardDescription className="flex items-center gap-4 mt-1">
                    <span>{assignment.subject}</span>
                    <span>•</span>
                    <span>By {assignment.teacherName}</span>
                  </CardDescription>
                </div>
                {getStatusBadge(assignment.id)}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{assignment.description}</p>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{assignment.duration} minutes</span>
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  <span>{assignment.questions.length} questions</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4" />
                  <span>{assignment.totalPoints} points</span>
                </div>
                <div className="ml-auto text-right">
                  <span className="text-xs">Due: {format(new Date(assignment.dueDate), 'MMM dd, yyyy')}</span>
                </div>
              </div>
              
              <div className="flex justify-end">
                {getActionButton(assignment.id)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
