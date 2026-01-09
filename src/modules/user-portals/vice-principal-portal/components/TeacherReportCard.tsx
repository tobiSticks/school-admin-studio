import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TeacherReport } from '../types';
import { formatDate, getStatusColor } from '../lib/utils';
import { FileText, Clock, CheckCircle, AlertCircle, Eye } from 'lucide-react';

interface TeacherReportCardProps {
  report: TeacherReport;
  onReview?: (reportId: string) => void;
  onRemind?: (reportId: string) => void;
}

export const TeacherReportCard = ({ report, onReview, onRemind }: TeacherReportCardProps) => {
  const isOverdue = report.status === 'overdue';
  const isPending = report.status === 'pending';
  const isSubmitted = report.status === 'submitted';

  return (
    <Card className={`hover:shadow-md transition-shadow ${isOverdue ? 'border-red-200 dark:border-red-900' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${isOverdue ? 'bg-red-100 dark:bg-red-900/30' : 'bg-primary/10'}`}>
              <FileText className={`w-5 h-5 ${isOverdue ? 'text-red-600 dark:text-red-400' : 'text-primary'}`} />
            </div>
            <div>
              <h4 className="font-semibold">{report.teacherName}</h4>
              <p className="text-sm text-muted-foreground">{report.subject} • {report.department}</p>
            </div>
          </div>
          <Badge className={getStatusColor(report.status)} variant="secondary">
            {report.status}
          </Badge>
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Report Type</span>
            <span className="font-medium">{report.reportType}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Due Date
            </span>
            <span className={`font-medium ${isOverdue ? 'text-red-600 dark:text-red-400' : ''}`}>
              {formatDate(report.dueDate)}
            </span>
          </div>
          {report.submittedDate && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Submitted
              </span>
              <span className="font-medium text-green-600 dark:text-green-400">
                {formatDate(report.submittedDate)}
              </span>
            </div>
          )}
        </div>

        <div className="flex gap-2 mt-4">
          {isSubmitted && (
            <Button
              size="sm"
              className="flex-1"
              onClick={() => onReview?.(report.id)}
            >
              <Eye className="w-4 h-4 mr-2" />
              Review
            </Button>
          )}
          {(isPending || isOverdue) && (
            <Button
              variant={isOverdue ? 'destructive' : 'outline'}
              size="sm"
              className="flex-1"
              onClick={() => onRemind?.(report.id)}
            >
              <AlertCircle className="w-4 h-4 mr-2" />
              Send Reminder
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};