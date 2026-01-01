// Bulk actions component for promoting entire class
import { Button } from '@/components/ui/button';
import { CheckCircle, RotateCcw, Users } from 'lucide-react';
import { Card } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

import { Student } from '../types/student';

interface BulkActionsProps {
  totalStudents: number;
  promotedCount: number;
  onPromoteAll: () => void;
  onReverseAll: () => void;
}

export const BulkActions = ({ 
  totalStudents, 
  promotedCount, 
  onPromoteAll, 
  onReverseAll 
}: BulkActionsProps) => {
  const hasUnpromotedStudents = promotedCount < totalStudents;
  const hasPromotedStudents = promotedCount > 0;

  return (
    <Card className="p-6 mb-6 shadow-card">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-full bg-primary/10">
            <Users className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Bulk Actions</h3>
            <p className="text-sm text-muted-foreground">
              Apply actions to all students at once
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          {hasPromotedStudents && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reverse All
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reverse All Promotions?</AlertDialogTitle>
                  <AlertDialogDescription className="space-y-3">
                    <div>
                      This will reverse promotion status for all {promotedCount} promoted students.
                    </div>
                    <div className="bg-destructive/10 p-3 rounded-lg border border-destructive/20">
                      <div className="text-sm text-destructive font-semibold mb-2">⚠️ Warning</div>
                      <div className="text-sm">
                        <ul className="list-disc list-inside space-y-1">
                          <li>All students will be marked as "Not Promoted"</li>
                          <li>Current term results will be unarchived</li>
                          <li>This action will be logged in the audit trail</li>
                        </ul>
                      </div>
                    </div>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onReverseAll}
                    className="bg-destructive hover:bg-destructive/90"
                  >
                    Confirm Bulk Reversal
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>
    </Card>
  );
};
