export interface Parent {
  id: string;
  name: string;
  relationship: 'Father' | 'Mother' | 'Guardian';
  occupation: string;
  stateOfOrigin: string;
  nationality: string;
  phone: string;
  email: string;
  workplace: string;
  residenceAddress?: string;
  studentIds: string[];
  addedDate: string;
}

export interface EnrolledStudent {
  id: string;
  // Student Information
  surname: string;
  firstName: string;
  middleName: string;
  sex: string;
  age: number;
  dob: string;
  placeOfBirth: string;
  language: string;
  stateOfOrigin: string;
  lga: string;
  nationality: string;
  religion: string;
  previousSchools: string;
  classCompleted: string;
  classSought: string;
  
  // Parent Information
  fatherName: string;
  fatherOccupation: string;
  fatherState: string;
  fatherNationality: string;
  fatherPhone: string;
  fatherEmail: string;
  fatherWorkplace: string;
  fatherResidence: string;
  motherName: string;
  motherOccupation: string;
  motherState: string;
  motherNationality: string;
  motherPhone: string;
  motherEmail: string;
  motherWorkplace: string;
  
  // Disability Information
  hasDisability: string;
  hasLearningDisability: string;
  
  // Picture
  picture: string | null;
  
  // Metadata
  enrollmentDate: string;
  enrolledBy: string;
}
