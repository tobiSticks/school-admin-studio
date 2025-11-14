// Dialog for confirming student promotion
import { Student, PromotionStatus } from '../types/student';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { defaultCriteria } from '../data/mockStudents';

interface PromoteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student;
  onConfirm: (status: PromotionStatus) => void;
}

export const PromoteDialog = ({ open, onOpenChange, student, onConfirm }: PromoteDialogProps) => {
  // Determine if student meets all criteria
  const meetsAcademic = student.academic_score >= defaultCriteria.min_academic_score;
  const meetsAttendance = student.attendance_percentage >= defaultCriteria.min_attendance_percentage;
  const meetsBehavioral = student.behavioral_score >= defaultCriteria.min_behavioral_score;
  const meetsAllCriteria = meetsAcademic && meetsAttendance && meetsBehavioral;

  const handlePromote = () => {
    const status: PromotionStatus = meetsAllCriteria ? 'promoted' : 'conditional';
    onConfirm(status);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            {meetsAllCriteria ? (
              <>
                <CheckCircle className="w-5 h-5 text-success" />
                Promote Student
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-warning" />
                Conditional Promotion
              </>
            )}
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-4">
            <div>
              You are about to promote{' '}
              <span className="font-semibold text-foreground">
                {student.first_name} {student.last_name}
              </span>{' '}
              from {student.grade_level}.
            </div>

            <div className="bg-muted p-4 rounded-lg space-y-2">
              <div className="text-sm font-semibold text-foreground mb-2">Performance Summary:</div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Academic Score:</span>
                  <span className={meetsAcademic ? 'text-success' : 'text-destructive'}>
                    {student.academic_score}% {meetsAcademic ? '✓' : '✗'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Attendance:</span>
                  <span className={meetsAttendance ? 'text-success' : 'text-destructive'}>
                    {student.attendance_percentage}% {meetsAttendance ? '✓' : '✗'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Behavioral Score:</span>
                  <span className={meetsBehavioral ? 'text-success' : 'text-destructive'}>
                    {student.behavioral_score}% {meetsBehavioral ? '✓' : '✗'}
                  </span>
                </div>
              </div>
            </div>

            {!meetsAllCriteria && (
              <div className="bg-warning-light p-3 rounded-lg text-sm">
                <strong>Note:</strong> This student does not meet all promotion criteria and will be marked for conditional promotion.
              </div>
            )}

            <div className="text-xs text-muted-foreground">
              This action will archive the student's current term results and update their promotion status.
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handlePromote}
            className={meetsAllCriteria ? 'bg-success hover:bg-success/90' : 'bg-warning hover:bg-warning/90'}
          >
            Confirm {meetsAllCriteria ? 'Promotion' : 'Conditional Promotion'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
