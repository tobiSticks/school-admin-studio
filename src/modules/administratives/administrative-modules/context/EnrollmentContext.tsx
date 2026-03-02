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

const PLACEHOLDER_STUDENTS: EnrolledStudent[] = [];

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
