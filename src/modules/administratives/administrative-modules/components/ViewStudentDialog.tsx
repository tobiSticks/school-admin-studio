import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useEnrollment } from '../context/EnrollmentContext';
import { User, Calendar, Clock, UserCheck, IdCard, Heart, Accessibility, CarFront } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';

interface ViewStudentDialogProps {
  studentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ViewStudentDialog = ({ studentId, open, onOpenChange }: ViewStudentDialogProps) => {
  const { getStudentById } = useEnrollment();
  const student = getStudentById(studentId);
  const [enrollerName, setEnrollerName] = useState<string>('');

  useEffect(() => {
    if (!student?.enrolledBy || !open) return;
    const fetchName = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('user_id', student.enrolledBy)
        .maybeSingle();
      setEnrollerName(data?.full_name || student.enrolledBy);
    };
    fetchName();
  }, [student?.enrolledBy, open]);

  if (!student) return null;

  const enrollmentDate = student.enrollmentDate ? new Date(student.enrollmentDate) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-[calc(100vw-1rem)] sm:w-[95vw] max-h-[95vh] sm:max-h-[90vh] p-0 gap-0 rounded-lg flex flex-col">
        <DialogHeader className="px-3 pt-3 pb-2 sm:px-6 sm:pt-6 sm:pb-3 flex-shrink-0">
          <DialogTitle className="text-base sm:text-xl">Student Profile</DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Complete student enrollment details
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-3 sm:px-6 sm:pb-6 space-y-4 sm:space-y-5">

          {/* Header Card */}
          <div className="bg-muted/50 rounded-lg p-3 sm:p-4 flex flex-col sm:flex-row items-center sm:items-start gap-3 sm:gap-4">
            <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-background border-2 border-border flex items-center justify-center overflow-hidden flex-shrink-0">
              {student.picture ? (
                <img
                  src={student.picture}
                  alt={`${student.firstName} ${student.surname}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="h-10 w-10 text-muted-foreground" />
              )}
            </div>
             <div className="flex-1 text-center sm:text-left space-y-1.5 sm:space-y-2 min-w-0">
              <h3 className="text-base sm:text-xl font-bold truncate">
                {student.surname} {student.firstName} {student.middleName}
              </h3>
              <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
                <Badge variant="secondary" className="text-xs">{student.sex}</Badge>
                <Badge variant="secondary" className="text-xs">{student.age} yrs</Badge>
                <Badge className="text-xs">{student.classSought}</Badge>
              </div>
              <div className="space-y-0.5 text-xs text-muted-foreground">
                {student.manualAdmissionNumber && (
                  <p><span className="font-medium">Old Adm. No:</span> {student.manualAdmissionNumber}</p>
                )}
                {student.autoAdmissionNumber && (
                  <p><span className="font-medium">Auto Adm. No:</span> {student.autoAdmissionNumber}</p>
                )}
              </div>
            </div>
          </div>

          {/* Timestamp Section */}
          <div className="bg-accent/30 rounded-lg p-2.5 sm:p-3 flex flex-col gap-1.5 sm:flex-row sm:gap-6 text-xs">
            <div className="flex items-center gap-2">
              <UserCheck className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground">Enrolled by:</span>
              <span className="font-medium truncate">{enrollerName || 'N/A'}</span>
            </div>
            {enrollmentDate && (
              <>
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-medium">{format(enrollmentDate, 'dd MMM yyyy')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground">Time:</span>
                  <span className="font-medium">{format(enrollmentDate, 'hh:mm a')}</span>
                </div>
              </>
            )}
          </div>

          <Separator />

          {/* Student Information */}
          <Section icon={<IdCard className="h-4 w-4" />} title="Personal Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoItem label="Date of Birth" value={student.dob} />
              <InfoItem label="Place of Birth" value={student.placeOfBirth} />
              <InfoItem label="Language" value={student.language} />
              <InfoItem label="State of Origin" value={student.stateOfOrigin} />
              <InfoItem label="LGA" value={student.lga} />
              <InfoItem label="Nationality" value={student.nationality} />
              <InfoItem label="Religion" value={student.religion} />
              <InfoItem label="Class Completed" value={student.classCompleted} />
              <div className="sm:col-span-2">
                <InfoItem label="Previous Schools" value={student.previousSchools} />
              </div>
            </div>
          </Section>

          <Separator />

          {/* Father/Guardian */}
          <Section icon={<Heart className="h-4 w-4" />} title="Father/Guardian">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoItem label="Name" value={student.fatherName} />
              <InfoItem label="Occupation" value={student.fatherOccupation} />
              <InfoItem label="State" value={student.fatherState} />
              <InfoItem label="Nationality" value={student.fatherNationality} />
              <InfoItem label="Phone" value={student.fatherPhone} />
              <InfoItem label="Email" value={student.fatherEmail} />
              <div className="sm:col-span-2">
                <InfoItem label="Workplace" value={student.fatherWorkplace} />
              </div>
              <div className="sm:col-span-2">
                <InfoItem label="Residence" value={student.fatherResidence} />
              </div>
            </div>
          </Section>

          <Separator />

          {/* Mother */}
          <Section icon={<Heart className="h-4 w-4" />} title="Mother">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoItem label="Name" value={student.motherName} />
              <InfoItem label="Occupation" value={student.motherOccupation} />
              <InfoItem label="State" value={student.motherState} />
              <InfoItem label="Nationality" value={student.motherNationality} />
              <InfoItem label="Phone" value={student.motherPhone} />
              <InfoItem label="Email" value={student.motherEmail} />
              <div className="sm:col-span-2">
                <InfoItem label="Workplace" value={student.motherWorkplace} />
              </div>
            </div>
          </Section>

          <Separator />

          {/* After-School Pickup */}
          <Section icon={<CarFront className="h-4 w-4" />} title="After-School Pickup Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoItem label="Who picks the child?" value={student.pickupPerson} />
              {student.pickupPerson === 'Others' && (
                <>
                  <InfoItem label="Name" value={student.pickupOtherName} />
                  <InfoItem label="Phone" value={student.pickupOtherPhone} />
                  <InfoItem label="Relationship" value={student.pickupOtherRelationship} />
                </>
              )}
            </div>
          </Section>

          <Separator />

          {/* Disability */}
          <Section icon={<Accessibility className="h-4 w-4" />} title="Disability Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <InfoItem label="Has Disability" value={student.hasDisability} />
              <InfoItem label="Has Learning Disability" value={student.hasLearningDisability} />
            </div>
          </Section>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const Section = ({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) => (
  <div>
    <div className="flex items-center gap-2 mb-3">
      <span className="text-primary">{icon}</span>
      <h4 className="font-semibold text-sm">{title}</h4>
    </div>
    {children}
  </div>
);

const InfoItem = ({ label, value }: { label: string; value: string }) => (
  <div className="space-y-0.5">
    <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{label}</p>
    <p className="text-sm font-medium break-words">{value || 'N/A'}</p>
  </div>
);
