// Type definitions for Student Portal

export interface StudentDashboardStats {
  attendanceRate: number;
  averageGrade: number;
  pendingAssignments: number;
  upcomingExams: number;
}

export interface StudentProfile {
  id: string;
  studentId: string;
  name: string;
  class: string;
  section: string;
  rollNumber: string;
  profileImage?: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female';
  bloodGroup: string;
  address: string;
  email: string;
  phone: string;
  guardianName: string;
  guardianPhone: string;
  admissionDate: string;
  academicYear: string;
}

export interface AcademicResult {
  id: string;
  term: string;
  academicYear: string;
  subjects: SubjectResult[];
  overallScore: number;
  overallGrade: string;
  position: number;
  totalStudents: number;
  classTeacherRemark: string;
  principalRemark: string;
}

export interface SubjectResult {
  subject: string;
  ca1: number;
  ca2: number;
  exam: number;
  total: number;
  grade: string;
  teacherRemark: string;
}

export interface Assignment {
  id: string;
  subject: string;
  title: string;
  description: string;
  dueDate: string;
  submissionDate?: string;
  status: 'Pending' | 'Submitted' | 'Graded' | 'Overdue';
  score?: number;
  totalMarks: number;
  teacher: string;
  attachments?: string[];
}

export interface Exam {
  id: string;
  subject: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  venue: string;
  totalMarks: number;
  topics: string[];
  instructions: string;
}

export interface AttendanceRecord {
  date: string;
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
  remarks?: string;
}

export interface AttendanceSummary {
  totalDays: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
}

export interface TimetableSlot {
  day: string;
  time: string;
  subject: string;
  teacher: string;
  room: string;
}

export interface TeacherMessage {
  id: string;
  teacherName: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
  priority: 'High' | 'Medium' | 'Low';
}

export interface LibraryRecord {
  id: string;
  bookTitle: string;
  author: string;
  isbn: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  status: 'Borrowed' | 'Returned' | 'Overdue';
  fine?: number;
}

export interface FeeRecord {
  id: string;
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

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  type: 'Academic' | 'Sports' | 'Cultural' | 'Holiday' | 'Exam';
  mandatory: boolean;
}
