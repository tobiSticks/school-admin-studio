import { createContext, useContext, useState, ReactNode } from 'react';
import {
  ChildInfo,
  AcademicPerformance,
  AttendanceRecord,
  AttendanceSummary,
  FeeRecord,
  Announcement,
  TeacherMessage,
  EventCalendar,
  TransportInfo,
  ParentDashboardStats,
} from '../types';
import {
  mockChildren,
  mockDashboardStats,
  mockAcademicPerformance,
  mockAttendanceRecords,
  mockAttendanceSummary,
  mockFeeRecords,
  mockAnnouncements,
  mockTeacherMessages,
  mockEventCalendar,
  mockTransportInfo,
} from '../data/mockData';

interface ParentPortalContextType {
  children: ChildInfo[];
  dashboardStats: ParentDashboardStats;
  academicPerformance: AcademicPerformance[];
  attendanceRecords: AttendanceRecord[];
  attendanceSummary: AttendanceSummary[];
  feeRecords: FeeRecord[];
  announcements: Announcement[];
  teacherMessages: TeacherMessage[];
  eventCalendar: EventCalendar[];
  transportInfo: TransportInfo[];
  getChildById: (id: string) => ChildInfo | undefined;
  getAcademicPerformance: (studentId: string) => AcademicPerformance | undefined;
  getAttendanceSummary: (studentId: string) => AttendanceSummary | undefined;
  getFeeRecords: (studentId: string) => FeeRecord[];
  getTransportInfo: (studentId: string) => TransportInfo | undefined;
  markMessageAsRead: (messageId: string) => void;
}

const ParentPortalContext = createContext<ParentPortalContextType | undefined>(undefined);

export const ParentPortalProvider = ({ children: childrenProp }: { children: ReactNode }) => {
  const [children] = useState<ChildInfo[]>(mockChildren);
  const [dashboardStats] = useState<ParentDashboardStats>(mockDashboardStats);
  const [academicPerformance] = useState<AcademicPerformance[]>(mockAcademicPerformance);
  const [attendanceRecords] = useState<AttendanceRecord[]>(mockAttendanceRecords);
  const [attendanceSummary] = useState<AttendanceSummary[]>(mockAttendanceSummary);
  const [feeRecords] = useState<FeeRecord[]>(mockFeeRecords);
  const [announcements] = useState<Announcement[]>(mockAnnouncements);
  const [teacherMessages, setTeacherMessages] = useState<TeacherMessage[]>(mockTeacherMessages);
  const [eventCalendar] = useState<EventCalendar[]>(mockEventCalendar);
  const [transportInfo] = useState<TransportInfo[]>(mockTransportInfo);

  const getChildById = (id: string) => {
    return children.find((child) => child.id === id || child.studentId === id);
  };

  const getAcademicPerformance = (studentId: string) => {
    return academicPerformance.find((perf) => perf.studentId === studentId);
  };

  const getAttendanceSummary = (studentId: string) => {
    return attendanceSummary.find((summary) => summary.studentId === studentId);
  };

  const getFeeRecords = (studentId: string) => {
    return feeRecords.filter((record) => record.studentId === studentId);
  };

  const getTransportInfo = (studentId: string) => {
    return transportInfo.find((info) => info.studentId === studentId);
  };

  const markMessageAsRead = (messageId: string) => {
    setTeacherMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, read: true } : msg))
    );
  };

  return (
    <ParentPortalContext.Provider
      value={{
        children,
        dashboardStats,
        academicPerformance,
        attendanceRecords,
        attendanceSummary,
        feeRecords,
        announcements,
        teacherMessages,
        eventCalendar,
        transportInfo,
        getChildById,
        getAcademicPerformance,
        getAttendanceSummary,
        getFeeRecords,
        getTransportInfo,
        markMessageAsRead,
      }}
    >
      {childrenProp}
    </ParentPortalContext.Provider>
  );
};

export const useParentPortal = () => {
  const context = useContext(ParentPortalContext);
  if (context === undefined) {
    throw new Error('useParentPortal must be used within a ParentPortalProvider');
  }
  return context;
};
