import { createContext, useContext, useState, ReactNode } from 'react';
import { EnrolledStudent } from '../types';

interface EnrollmentContextType {
  students: EnrolledStudent[];
  addStudent: (student: EnrolledStudent) => void;
  updateStudent: (id: string, student: EnrolledStudent) => void;
  getStudentById: (id: string) => EnrolledStudent | undefined;
}

const EnrollmentContext = createContext<EnrollmentContextType | undefined>(undefined);

export const EnrollmentProvider = ({ children }: { children: ReactNode }) => {
  const [students, setStudents] = useState<EnrolledStudent[]>([]);

  const addStudent = (student: EnrolledStudent) => {
    setStudents((prev) => [...prev, student]);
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
