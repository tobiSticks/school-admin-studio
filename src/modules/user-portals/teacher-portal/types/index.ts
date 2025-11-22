export interface TeacherDashboardStats {
  totalClasses: number;
  totalStudents: number;
  pendingAssignments: number;
  upcomingLessons: number;
}

export interface ClassInfo {
  id: string;
  name: string;
  level: string;
  arm: string;
  subject: string;
  totalStudents: number;
  averageScore: number;
  nextLesson: string;
}

export interface StudentInfo {
  id: string;
  name: string;
  admissionNo: string;
  class: string;
  averageScore: number;
  attendance: number;
  behavior: 'excellent' | 'good' | 'fair' | 'poor';
  photoUrl?: string;
}

export interface Assignment {
  id: string;
  title: string;
  class: string;
  subject: string;
  dueDate: string;
  totalSubmissions: number;
  totalStudents: number;
  status: 'pending' | 'graded' | 'overdue';
}

export interface LessonPlan {
  id: string;
  title: string;
  class: string;
  subject: string;
  date: string;
  time: string;
  duration: string;
  topic: string;
  objectives: string[];
  status: 'upcoming' | 'ongoing' | 'completed';
}

export interface AttendanceRecord {
  id: string;
  class: string;
  subject: string;
  date: string;
  present: number;
  absent: number;
  late: number;
  totalStudents: number;
}

export interface GradeEntry {
  studentId: string;
  studentName: string;
  admissionNo: string;
  ca1: number;
  ca2: number;
  exam: number;
  total: number;
  grade: string;
}

export interface Message {
  id: string;
  from: string;
  fromType: 'parent' | 'student' | 'admin';
  subject: string;
  preview: string;
  date: string;
  isRead: boolean;
}

export interface TeacherPortalContextType {
  stats: TeacherDashboardStats;
  classes: ClassInfo[];
  students: StudentInfo[];
  assignments: Assignment[];
  lessonPlans: LessonPlan[];
  attendanceRecords: AttendanceRecord[];
  messages: Message[];
  selectedClass: string;
  setSelectedClass: (classId: string) => void;
  refreshData: () => void;
}
