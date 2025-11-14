// Student list component - displays all students with their promotion status
import { useState } from 'react';
import { Student, PromotionStatus } from '../types/student';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, AlertCircle, RotateCcw, User } from 'lucide-react';
import { PromoteDialog } from './PromoteDialog';
import { ReverseDialog } from './ReverseDialog';

interface StudentListProps {
  students: Student[];
  onPromote: (studentId: string, status: PromotionStatus) => void;
  onReverse: (studentId: string) => void;
}

export const StudentList = ({ students, onPromote, onReverse }: StudentListProps) => {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showPromoteDialog, setShowPromoteDialog] = useState(false);
  const [showReverseDialog, setShowReverseDialog] = useState(false);

  const getStatusBadge = (status: PromotionStatus) => {
    switch (status) {
      case 'promoted':
        return (
          <Badge className="bg-success text-success-foreground">
            <CheckCircle className="w-3 h-3 mr-1" />
            Promoted
          </Badge>
        );
      case 'conditional':
        return (
          <Badge className="bg-warning text-warning-foreground">
            <AlertCircle className="w-3 h-3 mr-1" />
            Conditional
          </Badge>
        );
      case 'reversed':
        return (
          <Badge variant="destructive">
            <RotateCcw className="w-3 h-3 mr-1" />
            Reversed
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <XCircle className="w-3 h-3 mr-1" />
            Not Promoted
          </Badge>
        );
    }
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-destructive';
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-4">
        {students.map((student) => (
          <Card key={student.student_id} className="p-6 shadow-card hover:shadow-card-hover transition-smooth">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-full bg-primary/10">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-foreground">
                      {student.first_name} {student.last_name}
                    </h3>
                    {getStatusBadge(student.promotion_status)}
                  </div>
                  <div className="text-sm text-muted-foreground mb-3">
                    Student ID: {student.student_id} • Class: {student.class_name}
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Academic</div>
                      <div className={`text-lg font-semibold ${getPerformanceColor(student.academic_score)}`}>
                        {student.academic_score}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Attendance</div>
                      <div className={`text-lg font-semibold ${getPerformanceColor(student.attendance_percentage)}`}>
                        {student.attendance_percentage}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground mb-1">Behavior</div>
                      <div className={`text-lg font-semibold ${getPerformanceColor(student.behavioral_score)}`}>
                        {student.behavioral_score}%
                      </div>
                    </div>
                  </div>

                  {student.teacher_recommendation && (
                    <div className="text-sm text-muted-foreground italic">
                      "{student.teacher_recommendation}"
                    </div>
                  )}

                  {student.timestamp && student.staff_details && (
                    <div className="mt-3 text-xs text-muted-foreground">
                      Last action by {student.staff_details.staff_name} on {new Date(student.timestamp).toLocaleString()}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2 lg:ml-4">
                {student.promotion_status === 'not_promoted' && (
                  <Button
                    onClick={() => {
                      setSelectedStudent(student);
                      setShowPromoteDialog(true);
                    }}
                    className="bg-primary hover:bg-primary-hover text-primary-foreground"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Promote
                  </Button>
                )}
                
                {(student.promotion_status === 'promoted' || student.promotion_status === 'conditional') && (
                  <Button
                    onClick={() => {
                      setSelectedStudent(student);
                      setShowReverseDialog(true);
                    }}
                    variant="destructive"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reverse
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {selectedStudent && (
        <>
          <PromoteDialog
            open={showPromoteDialog}
            onOpenChange={setShowPromoteDialog}
            student={selectedStudent}
            onConfirm={(status) => {
              onPromote(selectedStudent.student_id, status);
              setShowPromoteDialog(false);
              setSelectedStudent(null);
            }}
          />
          <ReverseDialog
            open={showReverseDialog}
            onOpenChange={setShowReverseDialog}
            student={selectedStudent}
            onConfirm={() => {
              onReverse(selectedStudent.student_id);
              setShowReverseDialog(false);
              setSelectedStudent(null);
            }}
          />
        </>
      )}
    </div>
  );
};
