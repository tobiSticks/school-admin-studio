export interface VicePrincipalDashboardStats {
  totalClasses: number;
  activeTeachers: number;
  pendingReports: number;
  disciplinaryCases: number;
}

export interface AcademicPerformance {
  classId: string;
  className: string;
  level: string;
  averageScore: number;
  passRate: number;
  teacherId: string;
  teacherName: string;
}

export interface DisciplinaryCase {
  id: string;
  studentName: string;
  admissionNo: string;
  class: string;
  incident: string;
  date: string;
  severity: 'minor' | 'moderate' | 'severe';
  status: 'pending' | 'resolved' | 'escalated';
}

export interface TeacherReport {
  id: string;
  teacherName: string;
  subject: string;
  reportType: string;
  dueDate: string;
  status: 'pending' | 'submitted' | 'reviewed';
}

export interface VicePrincipalPortalContextType {
  stats: VicePrincipalDashboardStats;
  academicPerformance: AcademicPerformance[];
  disciplinaryCases: DisciplinaryCase[];
  teacherReports: TeacherReport[];
  refreshData: () => void;
}
