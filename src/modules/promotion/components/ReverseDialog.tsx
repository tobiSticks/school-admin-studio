// Dialog for confirming promotion reversal
import { Student } from '../types/student';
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
import { RotateCcw } from 'lucide-react';

interface ReverseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student;
  onConfirm: () => void;
}

export const ReverseDialog = ({ open, onOpenChange, student, onConfirm }: ReverseDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-destructive" />
            Reverse Promotion
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-4">
            <div>
              You are about to reverse the promotion for{' '}
              <span className="font-semibold text-foreground">
                {student.first_name} {student.last_name}
              </span>.
            </div>

            <div className="bg-destructive/10 p-4 rounded-lg border border-destructive/20">
              <div className="text-sm text-destructive font-semibold mb-2">⚠️ Warning</div>
              <div className="text-sm text-foreground">
                This action will:
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Change the student's status to "Not Promoted"</li>
                  <li>Unarchive their current term results</li>
                  <li>Log this action with timestamp and staff details</li>
                </ul>
              </div>
            </div>

            <div className="text-xs text-muted-foreground">
              This reversal will be recorded in the system audit trail.
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
          >
            Confirm Reversal
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
