// Type definitions for Parent Portal

export interface ParentDashboardStats {
  totalChildren: number;
  pendingFees: number;
  upcomingEvents: number;
  unreadMessages: number;
}

export interface ChildInfo {
  id: string;
  studentId: string;
  name: string;
  class: string;
  section: string;
  rollNumber: string;
  profileImage?: string;
  academicYear: string;
}

export interface AcademicPerformance {
  studentId: string;
  term: string;
  subjects: SubjectGrade[];
  overallAverage: number;
  position: number;
  totalStudents: number;
  remarks: string;
}

export interface SubjectGrade {
  subject: string;
  ca1: number;
  ca2: number;
  exam: number;
  total: number;
  grade: string;
  remark: string;
}

export interface AttendanceRecord {
  studentId: string;
  date: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  remarks?: string;
}

export interface AttendanceSummary {
  studentId: string;
  totalDays: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  term: string;
  academicYear: string;
  feeType: string;
  amount: number;
  paid: number;
  balance: number;
  dueDate: string;
  status: 'Paid' | 'Partial' | 'Pending' | 'Overdue';
  paymentDate?: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  type: 'General' | 'Academic' | 'Event' | 'Fee' | 'Emergency';
  date: string;
  priority: 'High' | 'Medium' | 'Low';
  targetAudience: string[];
}

export interface TeacherMessage {
  id: string;
  studentId: string;
  teacherName: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
  priority: 'High' | 'Medium' | 'Low';
}

export interface EventCalendar {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  type: 'Academic' | 'Sports' | 'Cultural' | 'Holiday' | 'PTA' | 'Exam';
  mandatory: boolean;
}

export interface TransportInfo {
  studentId: string;
  routeNumber: string;
  routeName: string;
  pickupPoint: string;
  pickupTime: string;
  dropTime: string;
  driverName: string;
  driverPhone: string;
  vehicleNumber: string;
  status: 'Active' | 'Inactive';
}

export interface ResultCard {
  studentId: string;
  term: string;
  academicYear: string;
  subjects: SubjectGrade[];
  overallScore: number;
  overallGrade: string;
  position: number;
  totalStudents: number;
  attendance: {
    present: number;
    absent: number;
    total: number;
  };
  conduct: string;
  principalRemark: string;
  classTeacherRemark: string;
  nextTermBegins: string;
}
