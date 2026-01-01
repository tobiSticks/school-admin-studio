import { createContext, useContext, useState, ReactNode } from 'react';
import {
  StudentProfile,
  StudentDashboardStats,
  AcademicResult,
  Assignment,
  Exam,
  AttendanceRecord,
  AttendanceSummary,
  TimetableSlot,
  TeacherMessage,
  LibraryRecord,
  FeeRecord,
  Event,
} from '../types';
import {
  mockStudentProfile,
  mockDashboardStats,
  mockAcademicResults,
  mockAssignments,
  mockExams,
  mockAttendanceRecords,
  mockAttendanceSummary,
  mockTimetable,
  mockTeacherMessages,
  mockLibraryRecords,
  mockFeeRecords,
  mockEvents,
} from '../data/mockData';

interface StudentPortalContextType {
  studentProfile: StudentProfile;
  dashboardStats: StudentDashboardStats;
  academicResults: AcademicResult[];
  assignments: Assignment[];
  exams: Exam[];
  attendanceRecords: AttendanceRecord[];
  attendanceSummary: AttendanceSummary;
  timetable: TimetableSlot[];
  teacherMessages: TeacherMessage[];
  libraryRecords: LibraryRecord[];
  feeRecords: FeeRecord[];
  events: Event[];
  markMessageAsRead: (messageId: string) => void;
  submitAssignment: (assignmentId: string) => void;
}

const StudentPortalContext = createContext<StudentPortalContextType | undefined>(undefined);

export const StudentPortalProvider = ({ children }: { children: ReactNode }) => {
  const [studentProfile] = useState<StudentProfile>(mockStudentProfile);
  const [dashboardStats] = useState<StudentDashboardStats>(mockDashboardStats);
  const [academicResults] = useState<AcademicResult[]>(mockAcademicResults);
  const [assignments, setAssignments] = useState<Assignment[]>(mockAssignments);
  const [exams] = useState<Exam[]>(mockExams);
  const [attendanceRecords] = useState<AttendanceRecord[]>(mockAttendanceRecords);
  const [attendanceSummary] = useState<AttendanceSummary>(mockAttendanceSummary);
  const [timetable] = useState<TimetableSlot[]>(mockTimetable);
  const [teacherMessages, setTeacherMessages] = useState<TeacherMessage[]>(mockTeacherMessages);
  const [libraryRecords] = useState<LibraryRecord[]>(mockLibraryRecords);
  const [feeRecords] = useState<FeeRecord[]>(mockFeeRecords);
  const [events] = useState<Event[]>(mockEvents);

  const markMessageAsRead = (messageId: string) => {
    setTeacherMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, read: true } : msg))
    );
  };

  const submitAssignment = (assignmentId: string) => {
    setAssignments((prev) =>
      prev.map((assignment) =>
        assignment.id === assignmentId
          ? { ...assignment, status: 'Submitted' as const, submissionDate: new Date().toISOString() }
          : assignment
      )
    );
  };

  return (
    <StudentPortalContext.Provider
      value={{
        studentProfile,
        dashboardStats,
        academicResults,
        assignments,
        exams,
        attendanceRecords,
        attendanceSummary,
        timetable,
        teacherMessages,
        libraryRecords,
        feeRecords,
        events,
        markMessageAsRead,
        submitAssignment,
      }}
    >
      {children}
    </StudentPortalContext.Provider>
  );
};

export const useStudentPortal = () => {
  const context = useContext(StudentPortalContext);
  if (context === undefined) {
    throw new Error('useStudentPortal must be used within a StudentPortalProvider');
  }
  return context;
};
