// Type definitions for Vice Principal Portal

export interface VicePrincipalDashboardStats {
  totalClasses: number;
  activeTeachers: number;
  pendingReports: number;
  disciplinaryCases: number;
  studentWelfare: number;
  upcomingMeetings: number;
}

export interface AcademicPerformance {
  classId: string;
  className: string;
  level: string;
  averageScore: number;
  passRate: number;
  teacherId: string;
  teacherName: string;
  subject?: string;
  term: string;
  improvement: number;
}

export interface DisciplinaryCase {
  id: string;
  studentName: string;
  admissionNo: string;
  class: string;
  incident: string;
  description: string;
  date: string;
  severity: 'minor' | 'moderate' | 'severe';
  status: 'pending' | 'resolved' | 'escalated';
  reportedBy: string;
  actionTaken?: string;
  parentNotified: boolean;
}

export interface TeacherReport {
  id: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  department: string;
  reportType: 'Term Progress Report' | 'Mid-Term Assessment' | 'Weekly Report' | 'Special Incident';
  dueDate: string;
  submittedDate?: string;
  status: 'pending' | 'submitted' | 'reviewed' | 'overdue';
  content?: string;
}

export interface TeacherPerformance {
  id: string;
  teacherId: string;
  teacherName: string;
  department: string;
  subject: string;
  classesHandled: number;
  averageStudentScore: number;
  attendanceRate: number;
  reportSubmissionRate: number;
  rating: 'excellent' | 'good' | 'satisfactory' | 'needs_improvement';
}

export interface StudentWelfareCase {
  id: string;
  studentName: string;
  admissionNo: string;
  class: string;
  issueType: 'academic' | 'behavioral' | 'health' | 'family' | 'social';
  description: string;
  date: string;
  status: 'open' | 'in_progress' | 'resolved' | 'referred';
  assignedCounselor?: string;
  followUpDate?: string;
  notes?: string;
}

export interface MeetingSchedule {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  duration: string;
  location: string;
  type: 'staff' | 'department' | 'parent' | 'disciplinary' | 'academic';
  attendees: string[];
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  type: 'General' | 'Academic' | 'Staff' | 'Urgent' | 'Reminder';
  date: string;
  priority: 'High' | 'Medium' | 'Low';
  targetAudience: string[];
  author: string;
}

export interface DepartmentStats {
  id: string;
  name: string;
  head: string;
  teacherCount: number;
  studentCount: number;
  averagePerformance: number;
  pendingReports: number;
}

export interface VicePrincipalPortalContextType {
  stats: VicePrincipalDashboardStats;
  academicPerformance: AcademicPerformance[];
  disciplinaryCases: DisciplinaryCase[];
  teacherReports: TeacherReport[];
  teacherPerformance: TeacherPerformance[];
  studentWelfareCases: StudentWelfareCase[];
  meetingSchedule: MeetingSchedule[];
  announcements: Announcement[];
  departmentStats: DepartmentStats[];
  refreshData: () => void;
  updateCaseStatus: (caseId: string, status: DisciplinaryCase['status']) => void;
  updateReportStatus: (reportId: string, status: TeacherReport['status']) => void;
}