import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DisciplinaryCase } from '../types';
import { formatDate, getSeverityColor, getStatusColor } from '../lib/utils';
import { AlertTriangle, User, Calendar, FileText, Bell, CheckCircle, XCircle } from 'lucide-react';

interface DisciplinaryCaseCardProps {
  case_: DisciplinaryCase;
  onViewDetails?: (caseId: string) => void;
  onTakeAction?: (caseId: string) => void;
  compact?: boolean;
}

export const DisciplinaryCaseCard = ({
  case_,
  onViewDetails,
  onTakeAction,
  compact = false,
}: DisciplinaryCaseCardProps) => {
  if (compact) {
    return (
      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-muted rounded-full">
            <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium text-sm">{case_.studentName}</p>
            <p className="text-xs text-muted-foreground">{case_.class} • {case_.incident}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getSeverityColor(case_.severity)} variant="secondary">
            {case_.severity}
          </Badge>
          <Badge className={getStatusColor(case_.status)} variant="secondary">
            {case_.status}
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
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <CardTitle className="text-lg">{case_.studentName}</CardTitle>
              <p className="text-sm text-muted-foreground">{case_.admissionNo} • {case_.class}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <Badge className={getSeverityColor(case_.severity)} variant="secondary">
              {case_.severity}
            </Badge>
            <Badge className={getStatusColor(case_.status)} variant="secondary">
              {case_.status}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="font-semibold text-sm mb-1">{case_.incident}</h4>
          <p className="text-sm text-muted-foreground">{case_.description}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span>{formatDate(case_.date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-muted-foreground" />
            <span>{case_.reportedBy}</span>
          </div>
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-muted-foreground" />
            <span className={case_.parentNotified ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}>
              {case_.parentNotified ? 'Parent Notified' : 'Parent Not Notified'}
            </span>
          </div>
        </div>

        {case_.actionTaken && (
          <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span className="font-medium text-sm text-green-700 dark:text-green-300">Action Taken</span>
            </div>
            <p className="text-sm text-green-600 dark:text-green-400">{case_.actionTaken}</p>
          </div>
        )}

        {case_.status === 'pending' && (
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => onViewDetails?.(case_.id)}
            >
              <FileText className="w-4 h-4 mr-2" />
              View Details
            </Button>
            <Button
              size="sm"
              className="flex-1"
              onClick={() => onTakeAction?.(case_.id)}
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Take Action
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};