import { useState } from 'react';
import AdmissionHeader from '../components/AdmissionHeader';
import PictureUpload from '../components/PictureUpload';
import AdmissionNumberSection from '../components/AdmissionNumberSection';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Save } from 'lucide-react';
import { toast } from 'sonner';
import { useEnrollment } from '../context/EnrollmentContext';
import { EnrolledStudent } from '../types';

const EnrollmentForm = () => {
  const { addStudent } = useEnrollment();
  const [picture, setPicture] = useState<string | null>(null);
  const [manualAdmissionNumber, setManualAdmissionNumber] = useState('');
  const [autoAdmissionNumber, setAutoAdmissionNumber] = useState('');
  const [formData, setFormData] = useState({
    surname: '',
    firstName: '',
    middleName: '',
    sex: '',
    age: '',
    dob: '',
    placeOfBirth: '',
    language: '',
    stateOfOrigin: '',
    lga: '',
    nationality: '',
    religion: '',
    previousSchools: '',
    classCompleted: '',
    classSought: '',
    fatherName: '',
    fatherOccupation: '',
    fatherState: '',
    fatherNationality: '',
    fatherPhone: '',
    fatherEmail: '',
    fatherWorkplace: '',
    fatherResidence: '',
    motherName: '',
    motherOccupation: '',
    motherState: '',
    motherNationality: '',
    motherPhone: '',
    motherEmail: '',
    motherWorkplace: '',
    hasDisability: 'no',
    hasLearningDisability: 'no',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    // Basic validation
    if (!formData.surname || !formData.firstName || !formData.sex || !formData.dob) {
      toast.error('Please fill in all required fields (Surname, First Name, Sex, Date of Birth)');
      return;
    }

    if (!manualAdmissionNumber && !autoAdmissionNumber) {
      toast.error('Please provide at least one admission number (manual or auto-generated)');
      return;
    }

    const newStudent: EnrolledStudent = {
      id: `STU-${Date.now()}`,
      manualAdmissionNumber: manualAdmissionNumber,
      autoAdmissionNumber: autoAdmissionNumber,
      surname: formData.surname,
      firstName: formData.firstName,
      middleName: formData.middleName,
      sex: formData.sex,
      age: parseInt(formData.age) || 0,
      dob: formData.dob,
      placeOfBirth: formData.placeOfBirth,
      language: formData.language,
      stateOfOrigin: formData.stateOfOrigin,
      lga: formData.lga,
      nationality: formData.nationality,
      religion: formData.religion,
      previousSchools: formData.previousSchools,
      classCompleted: formData.classCompleted,
      classSought: formData.classSought,
      fatherName: formData.fatherName,
      fatherOccupation: formData.fatherOccupation,
      fatherState: formData.fatherState,
      fatherNationality: formData.fatherNationality,
      fatherPhone: formData.fatherPhone,
      fatherEmail: formData.fatherEmail,
      fatherWorkplace: formData.fatherWorkplace,
      fatherResidence: formData.fatherResidence,
      motherName: formData.motherName,
      motherOccupation: formData.motherOccupation,
      motherState: formData.motherState,
      motherNationality: formData.motherNationality,
      motherPhone: formData.motherPhone,
      motherEmail: formData.motherEmail,
      motherWorkplace: formData.motherWorkplace,
      hasDisability: formData.hasDisability,
      hasLearningDisability: formData.hasLearningDisability,
      picture,
      enrollmentDate: new Date().toISOString(),
      enrolledBy: 'Admin',
    };

    // Save last admission number for auto-generation if auto number is being used
    if (autoAdmissionNumber) {
      const lastNumber = localStorage.getItem('admissionLastNumber');
      const currentNumber = lastNumber ? parseInt(lastNumber, 10) : 0;
      localStorage.setItem('admissionLastNumber', (currentNumber + 1).toString());
    }

    addStudent(newStudent);
    const displayNumber = manualAdmissionNumber && autoAdmissionNumber 
      ? `Manual: ${manualAdmissionNumber}, Auto: ${autoAdmissionNumber}`
      : manualAdmissionNumber || autoAdmissionNumber;
    toast.success(`Student ${formData.firstName} ${formData.surname} enrolled successfully with admission number: ${displayNumber}`);
    
    // Reset form
    setFormData({
      surname: '',
      firstName: '',
      middleName: '',
      sex: '',
      age: '',
      dob: '',
      placeOfBirth: '',
      language: '',
      stateOfOrigin: '',
      lga: '',
      nationality: '',
      religion: '',
      previousSchools: '',
      classCompleted: '',
      classSought: '',
      fatherName: '',
      fatherOccupation: '',
      fatherState: '',
      fatherNationality: '',
      fatherPhone: '',
      fatherEmail: '',
      fatherWorkplace: '',
      fatherResidence: '',
      motherName: '',
      motherOccupation: '',
      motherState: '',
      motherNationality: '',
      motherPhone: '',
      motherEmail: '',
      motherWorkplace: '',
      hasDisability: 'no',
      hasLearningDisability: 'no',
    });
    setPicture(null);
    setManualAdmissionNumber('');
    setAutoAdmissionNumber('');
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-card rounded-lg shadow-lg overflow-hidden">
          <AdmissionHeader />
          
          <div className="p-8 space-y-6">
            {/* Admission Number Section */}
            <AdmissionNumberSection
              manualAdmissionNumber={manualAdmissionNumber}
              autoAdmissionNumber={autoAdmissionNumber}
              classSought={formData.classSought}
              onManualNumberChange={setManualAdmissionNumber}
              onAutoNumberChange={setAutoAdmissionNumber}
            />

            {/* Picture Upload */}
            <PictureUpload onImageChange={setPicture} />

            {/* Student Information */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-6">Student Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="surname">Surname *</Label>
                  <Input
                    id="surname"
                    value={formData.surname}
                    onChange={(e) => handleInputChange('surname', e.target.value)}
                    placeholder="Enter surname"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="Enter first name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="middleName">Middle Name</Label>
                  <Input
                    id="middleName"
                    value={formData.middleName}
                    onChange={(e) => handleInputChange('middleName', e.target.value)}
                    placeholder="Enter middle name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sex">Sex *</Label>
                  <Select value={formData.sex} onValueChange={(value) => handleInputChange('sex', value)}>
                    <SelectTrigger id="sex">
                      <SelectValue placeholder="Select sex" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => handleInputChange('age', e.target.value)}
                    placeholder="Enter age"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth *</Label>
                  <Input
                    id="dob"
                    type="date"
                    value={formData.dob}
                    onChange={(e) => handleInputChange('dob', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="placeOfBirth">Place of Birth</Label>
                  <Input
                    id="placeOfBirth"
                    value={formData.placeOfBirth}
                    onChange={(e) => handleInputChange('placeOfBirth', e.target.value)}
                    placeholder="Enter place of birth"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="language">Language Spoken</Label>
                  <Input
                    id="language"
                    value={formData.language}
                    onChange={(e) => handleInputChange('language', e.target.value)}
                    placeholder="Enter language"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stateOfOrigin">State of Origin</Label>
                  <Input
                    id="stateOfOrigin"
                    value={formData.stateOfOrigin}
                    onChange={(e) => handleInputChange('stateOfOrigin', e.target.value)}
                    placeholder="Enter state"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lga">Local Government</Label>
                  <Input
                    id="lga"
                    value={formData.lga}
                    onChange={(e) => handleInputChange('lga', e.target.value)}
                    placeholder="Enter LGA"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nationality">Nationality</Label>
                  <Input
                    id="nationality"
                    value={formData.nationality}
                    onChange={(e) => handleInputChange('nationality', e.target.value)}
                    placeholder="Enter nationality"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="religion">Religion</Label>
                  <Input
                    id="religion"
                    value={formData.religion}
                    onChange={(e) => handleInputChange('religion', e.target.value)}
                    placeholder="Enter religion"
                  />
                </div>
                <div className="space-y-2 md:col-span-3">
                  <Label htmlFor="previousSchools">Previous School(s) Attended</Label>
                  <Textarea
                    id="previousSchools"
                    value={formData.previousSchools}
                    onChange={(e) => handleInputChange('previousSchools', e.target.value)}
                    placeholder="Provide details and dates"
                    className="min-h-[100px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="classCompleted">Class Just Completed</Label>
                  <Input
                    id="classCompleted"
                    value={formData.classCompleted}
                    onChange={(e) => handleInputChange('classCompleted', e.target.value)}
                    placeholder="e.g., Primary 5"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="classSought">Class Into Which Admission Is Sought</Label>
                  <Input
                    id="classSought"
                    value={formData.classSought}
                    onChange={(e) => handleInputChange('classSought', e.target.value)}
                    placeholder="e.g., Primary 6"
                  />
                </div>
              </div>
            </Card>

            {/* Parent Information */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-6">Parent/Guardian Information</h3>
              <Tabs defaultValue="father" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="father">Father/Guardian</TabsTrigger>
                  <TabsTrigger value="mother">Mother</TabsTrigger>
                </TabsList>
                <TabsContent value="father" className="space-y-4 mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fatherName">Name of Father/Guardian</Label>
                      <Input
                        id="fatherName"
                        value={formData.fatherName}
                        onChange={(e) => handleInputChange('fatherName', e.target.value)}
                        placeholder="Enter full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fatherOccupation">Occupation</Label>
                      <Input
                        id="fatherOccupation"
                        value={formData.fatherOccupation}
                        onChange={(e) => handleInputChange('fatherOccupation', e.target.value)}
                        placeholder="Enter occupation"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fatherState">State of Origin</Label>
                      <Input
                        id="fatherState"
                        value={formData.fatherState}
                        onChange={(e) => handleInputChange('fatherState', e.target.value)}
                        placeholder="Enter state"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fatherNationality">Nationality</Label>
                      <Input
                        id="fatherNationality"
                        value={formData.fatherNationality}
                        onChange={(e) => handleInputChange('fatherNationality', e.target.value)}
                        placeholder="Enter nationality"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fatherPhone">Phone</Label>
                      <Input
                        id="fatherPhone"
                        type="tel"
                        value={formData.fatherPhone}
                        onChange={(e) => handleInputChange('fatherPhone', e.target.value)}
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fatherEmail">Email</Label>
                      <Input
                        id="fatherEmail"
                        type="email"
                        value={formData.fatherEmail}
                        onChange={(e) => handleInputChange('fatherEmail', e.target.value)}
                        placeholder="Enter email address"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="fatherWorkplace">Workplace Address</Label>
                      <Input
                        id="fatherWorkplace"
                        value={formData.fatherWorkplace}
                        onChange={(e) => handleInputChange('fatherWorkplace', e.target.value)}
                        placeholder="Enter workplace address"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="fatherResidence">Residential Address</Label>
                      <Input
                        id="fatherResidence"
                        value={formData.fatherResidence}
                        onChange={(e) => handleInputChange('fatherResidence', e.target.value)}
                        placeholder="Enter residential address"
                      />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="mother" className="space-y-4 mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="motherName">Mother's Name</Label>
                      <Input
                        id="motherName"
                        value={formData.motherName}
                        onChange={(e) => handleInputChange('motherName', e.target.value)}
                        placeholder="Enter full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="motherOccupation">Occupation</Label>
                      <Input
                        id="motherOccupation"
                        value={formData.motherOccupation}
                        onChange={(e) => handleInputChange('motherOccupation', e.target.value)}
                        placeholder="Enter occupation"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="motherState">State of Origin</Label>
                      <Input
                        id="motherState"
                        value={formData.motherState}
                        onChange={(e) => handleInputChange('motherState', e.target.value)}
                        placeholder="Enter state"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="motherNationality">Nationality</Label>
                      <Input
                        id="motherNationality"
                        value={formData.motherNationality}
                        onChange={(e) => handleInputChange('motherNationality', e.target.value)}
                        placeholder="Enter nationality"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="motherPhone">Phone</Label>
                      <Input
                        id="motherPhone"
                        type="tel"
                        value={formData.motherPhone}
                        onChange={(e) => handleInputChange('motherPhone', e.target.value)}
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="motherEmail">Email</Label>
                      <Input
                        id="motherEmail"
                        type="email"
                        value={formData.motherEmail}
                        onChange={(e) => handleInputChange('motherEmail', e.target.value)}
                        placeholder="Enter email address"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="motherWorkplace">Workplace Address</Label>
                      <Input
                        id="motherWorkplace"
                        value={formData.motherWorkplace}
                        onChange={(e) => handleInputChange('motherWorkplace', e.target.value)}
                        placeholder="Enter workplace address"
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </Card>

            {/* Disability Information */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-6">Disability Information</h3>
              <div className="space-y-6">
                <div className="space-y-3">
                  <Label className="text-base">Does your child have any disability?</Label>
                  <RadioGroup
                    value={formData.hasDisability}
                    onValueChange={(value) => handleInputChange('hasDisability', value)}
                    className="flex gap-6"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="disability-yes" />
                      <Label htmlFor="disability-yes" className="font-normal cursor-pointer">
                        Yes
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="disability-no" />
                      <Label htmlFor="disability-no" className="font-normal cursor-pointer">
                        No
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
                <div className="space-y-3">
                  <Label className="text-base">Does your child have learning disability?</Label>
                  <RadioGroup
                    value={formData.hasLearningDisability}
                    onValueChange={(value) => handleInputChange('hasLearningDisability', value)}
                    className="flex gap-6"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="yes" id="learning-yes" />
                      <Label htmlFor="learning-yes" className="font-normal cursor-pointer">
                        Yes
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="no" id="learning-no" />
                      <Label htmlFor="learning-no" className="font-normal cursor-pointer">
                        No
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>
            </Card>

            {/* Form Actions */}
            <Card className="p-6">
              <div className="flex flex-wrap gap-4">
                <Button onClick={handleSubmit} className="flex-1 md:flex-none">
                  <Save className="mr-2 h-4 w-4" />
                  Enroll Student
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentForm;
