import React, { createContext, useContext, useState, ReactNode } from 'react';
import { TeacherPortalContextType } from '../types';
import { mockStats, mockClasses, mockStudents, mockAssignments, mockLessonPlans, mockAttendance, mockMessages } from '../data/mockData';

const TeacherPortalContext = createContext<TeacherPortalContextType | undefined>(undefined);

export function TeacherPortalProvider({ children }: { children: ReactNode }) {
  const [selectedClass, setSelectedClass] = useState<string>('all');

  const refreshData = () => {
    console.log('Refreshing teacher portal data...');
  };

  const value: TeacherPortalContextType = {
    stats: mockStats,
    classes: mockClasses,
    students: mockStudents,
    assignments: mockAssignments,
    lessonPlans: mockLessonPlans,
    attendanceRecords: mockAttendance,
    messages: mockMessages,
    selectedClass,
    setSelectedClass,
    refreshData
  };

  return (
    <TeacherPortalContext.Provider value={value}>
      {children}
    </TeacherPortalContext.Provider>
  );
}

export function useTeacherPortal() {
  const context = useContext(TeacherPortalContext);
  if (context === undefined) {
    throw new Error('useTeacherPortal must be used within a TeacherPortalProvider');
  }
  return context;
}
