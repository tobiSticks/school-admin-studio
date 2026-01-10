import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { StaffPerformance } from '../types';
import { getRatingColor, getRatingLabel } from '../lib/utils';
import { Star, BookOpen, Calendar } from 'lucide-react';

interface StaffPerformanceCardProps {
  staff: StaffPerformance;
  onViewDetails?: (id: string) => void;
  compact?: boolean;
}

export const StaffPerformanceCard = ({
  staff,
  onViewDetails,
  compact = false,
}: StaffPerformanceCardProps) => {
  const ratingPercent = (staff.rating / 5) * 100;

  if (compact) {
    return (
      <div 
        className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
        onClick={() => onViewDetails?.(staff.id)}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-semibold text-primary">
              {staff.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </span>
          </div>
          <div>
            <p className="font-medium text-sm">{staff.name}</p>
            <p className="text-xs text-muted-foreground">{staff.role}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Star className={`w-4 h-4 ${getRatingColor(staff.rating)}`} />
          <span className="font-semibold">{staff.rating.toFixed(1)}</span>
        </div>
      </div>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-semibold text-primary">
                {staff.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </span>
            </div>
            <div>
              <CardTitle className="text-lg">{staff.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{staff.role}</p>
            </div>
          </div>
          <Badge variant="outline">{staff.department}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Performance Rating</span>
            <div className="flex items-center gap-1">
              <Star className={`w-4 h-4 ${getRatingColor(staff.rating)}`} />
              <span className="font-semibold">{staff.rating.toFixed(1)}/5.0</span>
            </div>
          </div>
          <Progress value={ratingPercent} className="h-2" />
          <p className={`text-xs ${getRatingColor(staff.rating)}`}>
            {getRatingLabel(staff.rating)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Class Load</p>
              <p className="font-semibold">{staff.classLoad} Classes</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Attendance</p>
              <p className="font-semibold">{staff.attendance}%</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
