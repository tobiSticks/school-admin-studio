import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChildInfo } from '../types';
import { User, Eye } from 'lucide-react';

interface ChildCardProps {
  child: ChildInfo;
  onViewDetails: (childId: string) => void;
}

export const ChildCard = ({ child, onViewDetails }: ChildCardProps) => {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              {child.profileImage ? (
                <img src={child.profileImage} alt={child.name} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <User className="w-6 h-6 text-primary" />
              )}
            </div>
            <div>
              <CardTitle className="text-lg">{child.name}</CardTitle>
              <p className="text-sm text-muted-foreground">ID: {child.studentId}</p>
            </div>
          </div>
          <Badge variant="secondary">{child.class}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Section:</span>
            <span className="font-medium">{child.section}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Roll Number:</span>
            <span className="font-medium">{child.rollNumber}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Academic Year:</span>
            <span className="font-medium">{child.academicYear}</span>
          </div>
          <Button 
            className="w-full mt-4" 
            variant="outline"
            onClick={() => onViewDetails(child.id)}
          >
            <Eye className="w-4 h-4 mr-2" />
            View Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
