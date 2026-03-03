import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useEnrollment } from '../context/EnrollmentContext';
import { ScrollArea } from '@/components/ui/scroll-area';
import { User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface ViewStudentDialogProps {
  studentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ViewStudentDialog = ({ studentId, open, onOpenChange }: ViewStudentDialogProps) => {
  const { getStudentById } = useEnrollment();
  const student = getStudentById(studentId);

  if (!student) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Student Details</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(90vh-100px)] pr-4">
          <div className="space-y-6">
            {/* Picture and Basic Info */}
            <div className="flex items-start gap-6">
              <div className="w-32 h-32 rounded-lg bg-muted flex items-center justify-center overflow-hidden flex-shrink-0">
                {student.picture ? (
                  <img
                    src={student.picture}
                    alt={`${student.firstName} ${student.surname}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="h-16 w-16 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold">
                  {student.surname} {student.firstName} {student.middleName}
                </h3>
                <div className="space-y-1 mt-1">
                  {student.manualAdmissionNumber && (
                    <p className="text-muted-foreground">Manual Admission No: {student.manualAdmissionNumber}</p>
                  )}
                  {student.autoAdmissionNumber && (
                    <p className="text-muted-foreground">Auto Admission No: {student.autoAdmissionNumber}</p>
                  )}
                </div>
                <div className="flex gap-2 mt-2">
                  <Badge variant="outline">{student.sex}</Badge>
                  <Badge variant="outline">{student.age} years</Badge>
                  <Badge variant="outline">{student.classSought}</Badge>
                </div>
              </div>
            </div>

            <Separator />

            {/* Student Information */}
            <div>
              <h4 className="font-semibold text-lg mb-4">Student Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="Date of Birth" value={student.dob} />
                <InfoItem label="Place of Birth" value={student.placeOfBirth} />
                <InfoItem label="Language" value={student.language} />
                <InfoItem label="State of Origin" value={student.stateOfOrigin} />
                <InfoItem label="Local Government" value={student.lga} />
                <InfoItem label="Nationality" value={student.nationality} />
                <InfoItem label="Religion" value={student.religion} />
                <InfoItem label="Class Completed" value={student.classCompleted} />
                <div className="col-span-2">
                  <InfoItem label="Previous Schools" value={student.previousSchools} />
                </div>
              </div>
            </div>

            <Separator />

            {/* Father/Guardian Information */}
            <div>
              <h4 className="font-semibold text-lg mb-4">Father/Guardian Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="Name" value={student.fatherName} />
                <InfoItem label="Occupation" value={student.fatherOccupation} />
                <InfoItem label="State of Origin" value={student.fatherState} />
                <InfoItem label="Nationality" value={student.fatherNationality} />
                <InfoItem label="Phone" value={student.fatherPhone} />
                <InfoItem label="Email" value={student.fatherEmail} />
                <div className="col-span-2">
                  <InfoItem label="Workplace Address" value={student.fatherWorkplace} />
                </div>
                <div className="col-span-2">
                  <InfoItem label="Residential Address" value={student.fatherResidence} />
                </div>
              </div>
            </div>

            <Separator />

            {/* Mother Information */}
            <div>
              <h4 className="font-semibold text-lg mb-4">Mother Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="Name" value={student.motherName} />
                <InfoItem label="Occupation" value={student.motherOccupation} />
                <InfoItem label="State of Origin" value={student.motherState} />
                <InfoItem label="Nationality" value={student.motherNationality} />
                <InfoItem label="Phone" value={student.motherPhone} />
                <InfoItem label="Email" value={student.motherEmail} />
                <div className="col-span-2">
                  <InfoItem label="Workplace Address" value={student.motherWorkplace} />
                </div>
              </div>
            </div>

            <Separator />

            {/* Disability Information */}
            <div>
              <h4 className="font-semibold text-lg mb-4">Disability Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem label="Has Disability" value={student.hasDisability} />
                <InfoItem label="Has Learning Disability" value={student.hasLearningDisability} />
              </div>
            </div>

            <Separator />

            {/* Enrollment Metadata */}
            <div>
              <h4 className="font-semibold text-lg mb-4">Enrollment Details</h4>
              <div className="grid grid-cols-2 gap-4">
                <InfoItem
                  label="Enrollment Date"
                  value={new Date(student.enrollmentDate).toLocaleString()}
                />
                <InfoItem label="Enrolled By" value={student.enrolledBy} />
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
