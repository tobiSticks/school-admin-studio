import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useEnrollment } from '../context/EnrollmentContext';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { EnrolledStudent } from '../types';

interface UpdateStudentDialogProps {
  studentId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const UpdateStudentDialog = ({ studentId, open, onOpenChange }: UpdateStudentDialogProps) => {
  const { getStudentById, updateStudent } = useEnrollment();
  const student = getStudentById(studentId);
  const [formData, setFormData] = useState<EnrolledStudent | null>(null);

  useEffect(() => {
    if (student) {
      setFormData(student);
    }
  }, [student]);

  if (!student || !formData) return null;

  const handleInputChange = (field: keyof EnrolledStudent, value: string | number) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const handleUpdate = () => {
    if (formData) {
      updateStudent(studentId, formData);
      toast.success('Student information updated successfully');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl">Update Student Information</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[calc(90vh-180px)] pr-4">
          <Tabs defaultValue="student" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="student">Student Info</TabsTrigger>
              <TabsTrigger value="parent">Parent Info</TabsTrigger>
              <TabsTrigger value="other">Other Info</TabsTrigger>
            </TabsList>

            {/* Student Information Tab */}
            <TabsContent value="student" className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Surname</Label>
                  <Input
                    value={formData.surname}
                    onChange={(e) => handleInputChange('surname', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>First Name</Label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Middle Name</Label>
                  <Input
                    value={formData.middleName}
                    onChange={(e) => handleInputChange('middleName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Sex</Label>
                  <Select
                    value={formData.sex}
                    onValueChange={(value) => handleInputChange('sex', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date of Birth</Label>
                  <Input
                    type="date"
                    value={formData.dob}
                    onChange={(e) => handleInputChange('dob', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Place of Birth</Label>
                  <Input
                    value={formData.placeOfBirth}
                    onChange={(e) => handleInputChange('placeOfBirth', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Language</Label>
                  <Input
                    value={formData.language}
                    onChange={(e) => handleInputChange('language', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>State of Origin</Label>
                  <Input
                    value={formData.stateOfOrigin}
                    onChange={(e) => handleInputChange('stateOfOrigin', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Local Government</Label>
                  <Input
                    value={formData.lga}
                    onChange={(e) => handleInputChange('lga', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Nationality</Label>
                  <Input
                    value={formData.nationality}
                    onChange={(e) => handleInputChange('nationality', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Religion</Label>
                  <Input
                    value={formData.religion}
                    onChange={(e) => handleInputChange('religion', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Class Completed</Label>
                  <Input
                    value={formData.classCompleted}
                    onChange={(e) => handleInputChange('classCompleted', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Class Sought</Label>
                  <Input
                    value={formData.classSought}
                    onChange={(e) => handleInputChange('classSought', e.target.value)}
                  />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label>Previous Schools</Label>
                  <Textarea
                    value={formData.previousSchools}
                    onChange={(e) => handleInputChange('previousSchools', e.target.value)}
                  />
                </div>
              </div>
            </TabsContent>

            {/* Parent Information Tab */}
            <TabsContent value="parent" className="space-y-6 mt-4">
              <div>
                <h4 className="font-semibold mb-4">Father/Guardian</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={formData.fatherName}
                      onChange={(e) => handleInputChange('fatherName', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Occupation</Label>
                    <Input
                      value={formData.fatherOccupation}
                      onChange={(e) => handleInputChange('fatherOccupation', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input
                      value={formData.fatherPhone}
                      onChange={(e) => handleInputChange('fatherPhone', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      value={formData.fatherEmail}
                      onChange={(e) => handleInputChange('fatherEmail', e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-4">Mother</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      value={formData.motherName}
                      onChange={(e) => handleInputChange('motherName', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Occupation</Label>
                    <Input
                      value={formData.motherOccupation}
                      onChange={(e) => handleInputChange('motherOccupation', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input
                      value={formData.motherPhone}
                      onChange={(e) => handleInputChange('motherPhone', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      value={formData.motherEmail}
                      onChange={(e) => handleInputChange('motherEmail', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Other Information Tab */}
            <TabsContent value="other" className="space-y-4 mt-4">
              <div className="space-y-4">
                <div>
                  <Label className="mb-3 block">Has Disability</Label>
                  <RadioGroup
                    value={formData.hasDisability}
                    onValueChange={(value) => handleInputChange('hasDisability', value)}
                  >
                    <div className="flex gap-6">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="disability-yes-update" />
                        <Label htmlFor="disability-yes-update" className="font-normal">
                          Yes
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="disability-no-update" />
                        <Label htmlFor="disability-no-update" className="font-normal">
                          No
                        </Label>
                      </div>
                    </div>
                  </RadioGroup>
                </div>
                <div>
                  <Label className="mb-3 block">Has Learning Disability</Label>
                  <RadioGroup
                    value={formData.hasLearningDisability}
                    onValueChange={(value) => handleInputChange('hasLearningDisability', value)}
                  >
                    <div className="flex gap-6">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="learning-yes-update" />
                        <Label htmlFor="learning-yes-update" className="font-normal">
                          Yes
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="learning-no-update" />
                        <Label htmlFor="learning-no-update" className="font-normal">
                          No
                        </Label>
                      </div>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleUpdate}>Update Student</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
