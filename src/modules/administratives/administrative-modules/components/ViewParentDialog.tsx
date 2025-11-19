import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useParent } from '../context/ParentContext';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useEnrollment } from '../context/EnrollmentContext';

interface ViewParentDialogProps {
  parentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ViewParentDialog = ({ parentId, open, onOpenChange }: ViewParentDialogProps) => {
  const { getParentById } = useParent();
  const { students } = useEnrollment();
  const parent = getParentById(parentId);

  if (!parent) return null;

  const parentStudents = students.filter(student => parent.studentIds.includes(student.id));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Parent/Guardian Details</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(90vh-100px)] pr-4">
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                <User className="h-12 w-12 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold">{parent.name}</h3>
                <p className="text-muted-foreground">ID: {parent.id}</p>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline">{parent.relationship}</Badge>
                  <Badge variant="secondary">{parent.occupation}</Badge>
                </div>
              </div>
            </div>

            <Separator />

            {/* Contact Information */}
            <div>
              <h4 className="font-semibold text-lg mb-4">Contact Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="Phone" value={parent.phone} />
                <InfoItem label="Email" value={parent.email} />
                <InfoItem label="State of Origin" value={parent.stateOfOrigin} />
                <InfoItem label="Nationality" value={parent.nationality} />
                <div className="col-span-2">
                  <InfoItem label="Workplace Address" value={parent.workplace} />
                </div>
                {parent.residenceAddress && (
                  <div className="col-span-2">
                    <InfoItem label="Residential Address" value={parent.residenceAddress} />
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Children/Students */}
            <div>
              <h4 className="font-semibold text-lg mb-4">Children ({parentStudents.length})</h4>
              <div className="space-y-3">
                {parentStudents.map((student) => (
                  <div key={student.id} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                    <div className="w-12 h-12 rounded-lg bg-background flex items-center justify-center overflow-hidden flex-shrink-0">
                      {student.picture ? (
                        <img
                          src={student.picture}
                          alt={`${student.firstName} ${student.surname}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="h-6 w-6 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">
                        {student.surname} {student.firstName} {student.middleName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {student.id} • {student.classSought}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Metadata */}
            <div>
              <h4 className="font-semibold text-lg mb-4">Record Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem
                  label="Added Date"
                  value={new Date(parent.addedDate).toLocaleString()}
                />
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

const InfoItem = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-sm text-muted-foreground mb-1">{label}</p>
    <p className="font-medium">{value || 'N/A'}</p>
  </div>
);
