import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import {
  VicePrincipalPortalContextType,
  VicePrincipalDashboardStats,
  AcademicPerformance,
  DisciplinaryCase,
  TeacherReport,
  TeacherPerformance,
  StudentWelfareCase,
  MeetingSchedule,
  Announcement,
  DepartmentStats,
} from '../types';
import {
  mockStats,
  mockAcademicPerformance,
  mockDisciplinaryCases,
  mockTeacherReports,
  mockTeacherPerformance,
  mockStudentWelfareCases,
  mockMeetingSchedule,
  mockAnnouncements,
  mockDepartmentStats,
} from '../data/mockData';

const VicePrincipalPortalContext = createContext<VicePrincipalPortalContextType | undefined>(undefined);

export function VicePrincipalPortalProvider({ children }: { children: ReactNode }) {
  const [stats] = useState<VicePrincipalDashboardStats>(mockStats);
  const [academicPerformance] = useState<AcademicPerformance[]>(mockAcademicPerformance);
  const [disciplinaryCases, setDisciplinaryCases] = useState<DisciplinaryCase[]>(mockDisciplinaryCases);
  const [teacherReports, setTeacherReports] = useState<TeacherReport[]>(mockTeacherReports);
  const [teacherPerformance] = useState<TeacherPerformance[]>(mockTeacherPerformance);
  const [studentWelfareCases] = useState<StudentWelfareCase[]>(mockStudentWelfareCases);
  const [meetingSchedule] = useState<MeetingSchedule[]>(mockMeetingSchedule);
  const [announcements] = useState<Announcement[]>(mockAnnouncements);
  const [departmentStats] = useState<DepartmentStats[]>(mockDepartmentStats);

  const refreshData = useCallback(() => {
    console.log('Refreshing vice principal portal data...');
    // In production, this would fetch fresh data from the API
  }, []);

  const updateCaseStatus = useCallback((caseId: string, status: DisciplinaryCase['status']) => {
    setDisciplinaryCases(prev =>
      prev.map(c => (c.id === caseId ? { ...c, status } : c))
    );
  }, []);

  const updateReportStatus = useCallback((reportId: string, status: TeacherReport['status']) => {
    setTeacherReports(prev =>
      prev.map(r => (r.id === reportId ? { ...r, status } : r))
    );
  }, []);

  const value: VicePrincipalPortalContextType = {
    stats,
    academicPerformance,
    disciplinaryCases,
    teacherReports,
    teacherPerformance,
    studentWelfareCases,
    meetingSchedule,
    announcements,
    departmentStats,
    refreshData,
    updateCaseStatus,
    updateReportStatus,
  };

  return (
    <VicePrincipalPortalContext.Provider value={value}>
      {children}
    </VicePrincipalPortalContext.Provider>
  );
}

export function useVicePrincipalPortal() {
  const context = useContext(VicePrincipalPortalContext);
  if (context === undefined) {
    throw new Error('useVicePrincipalPortal must be used within a VicePrincipalPortalProvider');
  }
  return context;
}