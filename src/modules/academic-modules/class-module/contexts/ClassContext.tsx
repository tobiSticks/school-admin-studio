import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Class, ClassStudent, ClassTeacher, ClassStatistics, ClassActivity } from '../types';
import { mockClasses, mockStudents, mockTeachers, mockStatistics, mockActivities } from '../data/mockData';

interface ClassContextType {
  classes: Class[];
  students: ClassStudent[];
  teachers: ClassTeacher[];
  statistics: ClassStatistics;
  activities: ClassActivity[];
  selectedClass: Class | null;
  setSelectedClass: (classData: Class | null) => void;
  addClass: (classData: Class) => void;
  updateClass: (id: string, classData: Partial<Class>) => void;
  deleteClass: (id: string) => void;
  addStudent: (student: ClassStudent) => void;
  removeStudent: (studentId: string) => void;
}

const ClassContext = createContext<ClassContextType | undefined>(undefined);

export const ClassProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [classes, setClasses] = useState<Class[]>(mockClasses);
  const [students, setStudents] = useState<ClassStudent[]>(mockStudents);
  const [teachers] = useState<ClassTeacher[]>(mockTeachers);
  const [statistics] = useState<ClassStatistics>(mockStatistics);
  const [activities] = useState<ClassActivity[]>(mockActivities);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);

  const addClass = (classData: Class) => {
    setClasses([...classes, classData]);
  };

  const updateClass = (id: string, classData: Partial<Class>) => {
    setClasses(classes.map(c => (c.id === id ? { ...c, ...classData } : c)));
  };

  const deleteClass = (id: string) => {
    setClasses(classes.filter(c => c.id !== id));
  };

  const addStudent = (student: ClassStudent) => {
    setStudents([...students, student]);
  };

  const removeStudent = (studentId: string) => {
    setStudents(students.filter(s => s.id !== studentId));
  };

  return (
    <ClassContext.Provider
      value={{
        classes,
        students,
        teachers,
        statistics,
        activities,
        selectedClass,
        setSelectedClass,
        addClass,
        updateClass,
        deleteClass,
        addStudent,
        removeStudent,
      }}
    >
      {children}
    </ClassContext.Provider>
  );
};

export const useClass = () => {
  const context = useContext(ClassContext);
  if (context === undefined) {
    throw new Error('useClass must be used within a ClassProvider');
  }
  return context;
};
