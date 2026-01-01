import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, User, MapPin, BookOpen, MoreVertical } from 'lucide-react';
import { Class } from '../types';
import { calculateOccupancyRate, getOccupancyColor } from '../lib/utils';

interface ClassCardProps {
  classData: Class;
  onView: (classData: Class) => void;
  onEdit: (classData: Class) => void;
}

export const ClassCard: React.FC<ClassCardProps> = ({ classData, onView, onEdit }) => {
  const occupancyRate = calculateOccupancyRate(classData.currentEnrollment, classData.capacity);
  const occupancyColor = getOccupancyColor(occupancyRate);

  return (
    <Card className="hover:shadow-lg transition-all duration-300 hover:scale-[1.02] cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-xl font-bold">{classData.name}</CardTitle>
            {classData.stream && (
              <Badge variant="secondary" className="mt-1">
                {classData.stream}
              </Badge>
            )}
          </div>
          <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); onEdit(classData); }}>
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4" onClick={() => onView(classData)}>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="h-4 w-4" />
          <span>{classData.classTeacherName}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span>{classData.classroom}</span>
        </div>

        <div className="flex items-center justify-between pt-2 border-t">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">
              {classData.currentEnrollment}/{classData.capacity}
            </span>
          </div>
          <span className={`text-sm font-semibold ${occupancyColor}`}>
            {occupancyRate}% Full
          </span>
        </div>

        <div className="flex gap-2 pt-2">
          <Badge variant="outline" className="text-xs">
            <BookOpen className="h-3 w-3 mr-1" />
            {classData.term}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {classData.academicYear}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
};
