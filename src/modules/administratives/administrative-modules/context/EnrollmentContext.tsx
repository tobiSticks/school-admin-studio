import { createContext, useContext, useState, ReactNode } from 'react';
import { EnrolledStudent, Parent } from '../types';
import { useParent } from './ParentContext';
import { useStudentInfo } from '../../students-information/contexts/StudentInfoContext';
import type { StudentProfile } from '../../students-information/types/student-info';

interface EnrollmentContextType {
  students: EnrolledStudent[];
  addStudent: (student: EnrolledStudent) => void;
  updateStudent: (id: string, student: EnrolledStudent) => void;
  getStudentById: (id: string) => EnrolledStudent | undefined;
}

const EnrollmentContext = createContext<EnrollmentContextType | undefined>(undefined);

const PLACEHOLDER_STUDENTS: EnrolledStudent[] = [
  {
    id: 'STD001',
    manualAdmissionNumber: '',
    autoAdmissionNumber: 'SCH/25/0001',
    surname: 'Johnson',
    firstName: 'Michael',
    middleName: 'David',
    sex: 'Male',
    age: 12,
    dob: '2012-03-15',
    placeOfBirth: 'Lagos',
    language: 'English',
    stateOfOrigin: 'Lagos',
    lga: 'Ikeja',
    nationality: 'Nigerian',
    religion: 'Christianity',
    previousSchools: 'Green Valley Primary School',
    classCompleted: 'Primary 5',
    classSought: 'JSS 1',
    fatherName: 'Robert Johnson',
    fatherOccupation: 'Engineer',
    fatherState: 'Lagos',
    fatherNationality: 'Nigerian',
    fatherPhone: '+234 803 456 7890',
    fatherEmail: 'robert.johnson@email.com',
    fatherWorkplace: 'Shell Nigeria',
    fatherResidence: '45 Victoria Island, Lagos',
    motherName: 'Mary Johnson',
    motherOccupation: 'Teacher',
    motherState: 'Lagos',
    motherNationality: 'Nigerian',
    motherPhone: '+234 805 123 4567',
    motherEmail: 'mary.johnson@email.com',
    motherWorkplace: 'Lagos State Primary School',
    hasDisability: 'No',
    hasLearningDisability: 'No',
    picture: null,
    enrollmentDate: '2024-09-01',
    enrolledBy: 'Admin',
  },
  {
    id: 'STD002',
    manualAdmissionNumber: '',
    autoAdmissionNumber: 'SCH/25/0002',
    surname: 'Okafor',
    firstName: 'Chioma',
    middleName: 'Grace',
    sex: 'Female',
    age: 11,
    dob: '2013-07-22',
    placeOfBirth: 'Abuja',
    language: 'English, Igbo',
    stateOfOrigin: 'Anambra',
    lga: 'Awka South',
    nationality: 'Nigerian',
    religion: 'Christianity',
    previousSchools: 'Sunrise Academy',
    classCompleted: 'Primary 4',
    classSought: 'Primary 5',
    fatherName: 'Chukwudi Okafor',
    fatherOccupation: 'Business Owner',
    fatherState: 'Anambra',
    fatherNationality: 'Nigerian',
    fatherPhone: '+234 806 789 0123',
    fatherEmail: 'chukwudi.okafor@email.com',
    fatherWorkplace: 'Okafor Enterprises',
    fatherResidence: '12 Garki District, Abuja',
    motherName: 'Ngozi Okafor',
    motherOccupation: 'Nurse',
    motherState: 'Anambra',
    motherNationality: 'Nigerian',
    motherPhone: '+234 807 234 5678',
    motherEmail: 'ngozi.okafor@email.com',
    motherWorkplace: 'National Hospital Abuja',
    hasDisability: 'No',
    hasLearningDisability: 'No',
    picture: null,
    enrollmentDate: '2024-09-01',
    enrolledBy: 'Admin',
  },
  {
    id: 'STD003',
    manualAdmissionNumber: '',
    autoAdmissionNumber: 'SCH/25/0003',
    surname: 'Williams',
    firstName: 'Samuel',
    middleName: 'Ade',
    sex: 'Male',
    age: 13,
    dob: '2011-11-05',
    placeOfBirth: 'Ibadan',
    language: 'English, Yoruba',
    stateOfOrigin: 'Oyo',
    lga: 'Ibadan North',
    nationality: 'Nigerian',
    religion: 'Christianity',
    previousSchools: 'Victory High School',
    classCompleted: 'JSS 1',
    classSought: 'JSS 2',
    fatherName: 'Adewale Williams',
    fatherOccupation: 'Lawyer',
    fatherState: 'Oyo',
    fatherNationality: 'Nigerian',
    fatherPhone: '+234 808 345 6789',
    fatherEmail: 'adewale.williams@email.com',
    fatherWorkplace: 'Williams & Associates',
    fatherResidence: '78 Ring Road, Ibadan',
    motherName: 'Bukola Williams',
    motherOccupation: 'Accountant',
    motherState: 'Oyo',
    motherNationality: 'Nigerian',
    motherPhone: '+234 809 876 5432',
    motherEmail: 'bukola.williams@email.com',
    motherWorkplace: 'First Bank Nigeria',
    hasDisability: 'No',
    hasLearningDisability: 'No',
    picture: null,
    enrollmentDate: '2024-09-05',
    enrolledBy: 'Admin',
  },
  {
    id: 'STD004',
    manualAdmissionNumber: 'ADM-2024-004',
    autoAdmissionNumber: '',
    surname: 'Ibrahim',
    firstName: 'Fatima',
    middleName: 'Aisha',
    sex: 'Female',
    age: 10,
    dob: '2014-02-18',
    placeOfBirth: 'Kano',
    language: 'English, Hausa',
    stateOfOrigin: 'Kano',
    lga: 'Kano Municipal',
    nationality: 'Nigerian',
    religion: 'Islam',
    previousSchools: 'Al-Hikma Primary School',
    classCompleted: 'Primary 3',
    classSought: 'Primary 4',
    fatherName: 'Musa Ibrahim',
    fatherOccupation: 'Civil Servant',
    fatherState: 'Kano',
    fatherNationality: 'Nigerian',
    fatherPhone: '+234 810 234 5678',
    fatherEmail: 'musa.ibrahim@email.com',
    fatherWorkplace: 'Ministry of Education Kano',
    fatherResidence: '23 Sabon Gari, Kano',
    motherName: 'Hauwa Ibrahim',
    motherOccupation: 'Fashion Designer',
    motherState: 'Kano',
    motherNationality: 'Nigerian',
    motherPhone: '+234 811 345 6789',
    motherEmail: 'hauwa.ibrahim@email.com',
    motherWorkplace: 'Hauwa Fashion House',
    hasDisability: 'No',
    hasLearningDisability: 'No',
    picture: null,
    enrollmentDate: '2024-09-10',
    enrolledBy: 'Admin',
  },
  {
    id: 'STD005',
    manualAdmissionNumber: '',
    autoAdmissionNumber: 'SCH/25/0005',
    surname: 'Eze',
    firstName: 'Emmanuel',
    middleName: 'Chinedu',
    sex: 'Male',
    age: 14,
    dob: '2010-06-30',
    placeOfBirth: 'Enugu',
    language: 'English, Igbo',
    stateOfOrigin: 'Enugu',
    lga: 'Enugu East',
    nationality: 'Nigerian',
    religion: 'Christianity',
    previousSchools: 'Unity Secondary School',
    classCompleted: 'JSS 2',
    classSought: 'JSS 3',
    fatherName: 'Paul Eze',
    fatherOccupation: 'Pharmacist',
    fatherState: 'Enugu',
    fatherNationality: 'Nigerian',
    fatherPhone: '+234 812 456 7890',
    fatherEmail: 'paul.eze@email.com',
    fatherWorkplace: 'Eze Pharmacy Limited',
    fatherResidence: '56 Independence Layout, Enugu',
    motherName: 'Joy Eze',
    motherOccupation: 'Doctor',
    motherState: 'Enugu',
    motherNationality: 'Nigerian',
    motherPhone: '+234 813 567 8901',
    motherEmail: 'joy.eze@email.com',
    motherWorkplace: 'University of Nigeria Teaching Hospital',
    hasDisability: 'No',
    hasLearningDisability: 'No',
    picture: null,
    enrollmentDate: '2024-09-15',
    enrolledBy: 'Admin',
  },
];

export const EnrollmentProvider = ({ children }: { children: ReactNode }) => {
  const [students, setStudents] = useState<EnrolledStudent[]>(PLACEHOLDER_STUDENTS);
  const { addStudents } = useStudentInfo();

  const convertToStudentProfile = (student: EnrolledStudent): StudentProfile => {
    const admissionNumber = student.manualAdmissionNumber || student.autoAdmissionNumber || student.id;
    return {
      id: student.id,
      studentId: admissionNumber,
      firstName: student.firstName,
      lastName: student.surname,
      middleName: student.middleName,
      gender: student.sex === 'Male' ? 'Male' : 'Female',
      dateOfBirth: student.dob,
      placeOfBirth: student.placeOfBirth,
      nationality: student.nationality,
      stateOfOrigin: student.stateOfOrigin,
      lga: student.lga,
      religion: student.religion,
      language: student.language,
      address: student.fatherResidence || '',
      phone: student.fatherPhone || '',
      email: student.fatherEmail || '',
      photo: student.picture,
      className: student.classSought,
      department: '',
      admissionDate: student.enrollmentDate,
      admissionNumber,
      status: 'active',
      previousSchool: student.previousSchools,
      guardians: [
        ...(student.fatherName ? [{
          id: `g-f-${student.id}`,
          fullName: student.fatherName,
          relationship: 'Father' as const,
          phone: student.fatherPhone,
          email: student.fatherEmail,
          occupation: student.fatherOccupation,
          address: student.fatherResidence,
          isPrimary: true,
        }] : []),
        ...(student.motherName ? [{
          id: `g-m-${student.id}`,
          fullName: student.motherName,
          relationship: 'Mother' as const,
          phone: student.motherPhone,
          email: student.motherEmail,
          occupation: student.motherOccupation,
          address: '',
          isPrimary: !student.fatherName,
        }] : []),
      ],
      medicalRecord: {
        id: `med-${student.id}`,
        bloodGroup: '',
        genotype: '',
        allergies: [],
        conditions: student.hasDisability === 'Yes' ? ['Disability noted'] : [],
        medications: [],
        emergencyContact: student.fatherName || student.motherName || '',
        emergencyPhone: student.fatherPhone || student.motherPhone || '',
        lastCheckupDate: '',
        notes: student.hasLearningDisability === 'Yes' ? 'Learning disability noted' : '',
      },
      documents: [],
      academicRecords: [],
      paymentHistory: [],
      attendancePercentage: 100,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastModifiedBy: student.enrolledBy,
    };
  };

  const addStudent = (student: EnrolledStudent) => {
    setStudents((prev) => [...prev, student]);

    // Sync to Student Information module
    const profile = convertToStudentProfile(student);
    addStudents([profile]);
    
    // Extract and add parent information
    if (typeof window !== 'undefined') {
      const parentContext = (window as any).__parentContext;
      if (parentContext) {
        // Add Father
        if (student.fatherName) {
          const fatherId = `PAR-F-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          const father: Parent = {
            id: fatherId,
            name: student.fatherName,
            relationship: 'Father',
            occupation: student.fatherOccupation,
            stateOfOrigin: student.fatherState,
            nationality: student.fatherNationality,
            phone: student.fatherPhone,
            email: student.fatherEmail,
            workplace: student.fatherWorkplace,
            residenceAddress: student.fatherResidence,
            studentIds: [student.id],
            addedDate: new Date().toISOString(),
          };
          parentContext.addParent(father);
        }

        // Add Mother
        if (student.motherName) {
          const motherId = `PAR-M-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
          const mother: Parent = {
            id: motherId,
            name: student.motherName,
            relationship: 'Mother',
            occupation: student.motherOccupation,
            stateOfOrigin: student.motherState,
            nationality: student.motherNationality,
            phone: student.motherPhone,
            email: student.motherEmail,
            workplace: student.motherWorkplace,
            studentIds: [student.id],
            addedDate: new Date().toISOString(),
          };
          parentContext.addParent(mother);
        }
      }
    }
  };

  const updateStudent = (id: string, updatedStudent: EnrolledStudent) => {
    setStudents((prev) =>
      prev.map((student) => (student.id === id ? updatedStudent : student))
    );
  };

  const getStudentById = (id: string) => {
    return students.find((student) => student.id === id);
  };

  return (
    <EnrollmentContext.Provider value={{ students, addStudent, updateStudent, getStudentById }}>
      {children}
    </EnrollmentContext.Provider>
  );
};

export const useEnrollment = () => {
  const context = useContext(EnrollmentContext);
  if (context === undefined) {
    throw new Error('useEnrollment must be used within an EnrollmentProvider');
  }
  return context;
};
