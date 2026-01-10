import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PendingApproval } from '../types';
import { formatDate, getPriorityColor, getApprovalTypeColor, getApprovalTypeIcon } from '../lib/utils';
import { CheckCircle, XCircle, FileText, Clock } from 'lucide-react';

interface ApprovalCardProps {
  approval: PendingApproval;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onViewDetails?: (id: string) => void;
  compact?: boolean;
}

export const ApprovalCard = ({
  approval,
  onApprove,
  onReject,
  onViewDetails,
  compact = false,
}: ApprovalCardProps) => {
  const TypeIcon = getApprovalTypeIcon(approval.type);

  if (compact) {
    return (
      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-muted rounded-full">
            <TypeIcon className="w-4 h-4 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium text-sm">{approval.title}</p>
            <p className="text-xs text-muted-foreground">{approval.submittedBy} • {formatDate(approval.date)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getPriorityColor(approval.priority)} variant="secondary">
            {approval.priority}
          </Badge>
        </div>
      </div>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${getApprovalTypeColor(approval.type)}`}>
              <TypeIcon className="w-5 h-5" />
            </div>
            <div>
              <CardTitle className="text-lg">{approval.title}</CardTitle>
              <p className="text-sm text-muted-foreground">Submitted by {approval.submittedBy}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <Badge className={getPriorityColor(approval.priority)} variant="secondary">
              {approval.priority}
            </Badge>
            <Badge variant="outline">{approval.type}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>{formatDate(approval.date)}</span>
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onViewDetails?.(approval.id)}
          >
            <FileText className="w-4 h-4 mr-2" />
            View Details
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onReject?.(approval.id)}
            className="text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <XCircle className="w-4 h-4 mr-2" />
            Reject
          </Button>
          <Button
            size="sm"
            onClick={() => onApprove?.(approval.id)}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Approve
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
