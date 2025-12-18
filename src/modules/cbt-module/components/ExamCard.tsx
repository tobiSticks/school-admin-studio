import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, Calendar, Users, FileText, Play, Eye, Edit, Trash2, CheckCircle } from 'lucide-react';
import { CBTExam, CBTSubmission } from '../types';
import { format } from 'date-fns';

interface ExamCardProps {
  exam: CBTExam;
  userRole: 'student' | 'teacher' | 'admin';
  submission?: CBTSubmission;
  onStart?: () => void;
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onViewSubmissions?: () => void;
}

export function ExamCard({
  exam,
  userRole,
  submission,
  onStart,
  onView,
  onEdit,
  onDelete,
  onViewSubmissions,
}: ExamCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/10 text-green-600 border-green-500/30';
      case 'scheduled': return 'bg-blue-500/10 text-blue-600 border-blue-500/30';
      case 'completed': return 'bg-gray-500/10 text-gray-600 border-gray-500/30';
      case 'draft': return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30';
      case 'cancelled': return 'bg-red-500/10 text-red-600 border-red-500/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getExamTypeColor = (type: string) => {
    switch (type) {
      case 'exam': return 'bg-purple-500/10 text-purple-600';
      case 'test': return 'bg-blue-500/10 text-blue-600';
      case 'quiz': return 'bg-orange-500/10 text-orange-600';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const objectiveCount = exam.questions.filter(q => q.type === 'objective').length;
  const theoryCount = exam.questions.filter(q => q.type === 'theory').length;

  const canStartExam = userRole === 'student' && exam.status === 'active' && !submission;
  const canContinueExam = userRole === 'student' && submission?.status === 'in_progress';
  const hasCompleted = submission && ['submitted', 'auto_submitted', 'graded'].includes(submission.status);

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 border-border/50 overflow-hidden">
      <div className={`h-1 ${exam.status === 'active' ? 'bg-green-500' : exam.status === 'scheduled' ? 'bg-blue-500' : 'bg-gray-300'}`} />
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className={getExamTypeColor(exam.examType)}>
                {exam.examType.charAt(0).toUpperCase() + exam.examType.slice(1)}
              </Badge>
              <Badge variant="outline" className={getStatusColor(exam.status)}>
                {exam.status.charAt(0).toUpperCase() + exam.status.slice(1)}
              </Badge>
              {hasCompleted && submission?.grade && (
                <Badge variant="outline" className="bg-primary/10 text-primary">
                  Grade: {submission.grade} ({submission.percentage}%)
                </Badge>
              )}
            </div>
            <h3 className="text-lg font-semibold mt-2 line-clamp-2">{exam.title}</h3>
            <p className="text-sm text-muted-foreground">{exam.subject} • {exam.class}</p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">{exam.description}</p>
        
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Calendar className="h-4 w-4" />
            <span>{format(new Date(exam.scheduledDate), 'MMM dd, yyyy')}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{exam.duration} minutes</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <FileText className="h-4 w-4" />
            <span>{objectiveCount} Obj, {theoryCount} Theory</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{exam.totalPoints} marks</span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-border/50">
          {userRole === 'student' ? (
            <>
              {canStartExam && (
                <Button onClick={onStart} className="flex-1 gap-2">
                  <Play className="h-4 w-4" />
                  Start Exam
                </Button>
              )}
              {canContinueExam && (
                <Button onClick={onStart} className="flex-1 gap-2" variant="default">
                  <Play className="h-4 w-4" />
                  Continue
                </Button>
              )}
              {hasCompleted && (
                <Button onClick={onView} variant="outline" className="flex-1 gap-2">
                  <Eye className="h-4 w-4" />
                  View Result
                </Button>
              )}
              {!canStartExam && !canContinueExam && !hasCompleted && (
                <Button disabled className="flex-1 gap-2" variant="secondary">
                  <Clock className="h-4 w-4" />
                  Not Available
                </Button>
              )}
            </>
          ) : (
            <>
              <Button onClick={onViewSubmissions} variant="outline" className="flex-1 gap-2">
                <CheckCircle className="h-4 w-4" />
                Submissions
              </Button>
              <Button onClick={onEdit} variant="outline" size="icon">
                <Edit className="h-4 w-4" />
              </Button>
              <Button onClick={onDelete} variant="outline" size="icon" className="text-destructive hover:bg-destructive hover:text-destructive-foreground">
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
