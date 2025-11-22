import { VicePrincipalDashboardStats, AcademicPerformance, DisciplinaryCase, TeacherReport } from '../types';

export const mockStats: VicePrincipalDashboardStats = {
  totalClasses: 36,
  activeTeachers: 68,
  pendingReports: 12,
  disciplinaryCases: 8
};

export const mockAcademicPerformance: AcademicPerformance[] = [
  {
    classId: 'cls1',
    className: 'JSS 1A',
    level: 'JSS 1',
    averageScore: 72.5,
    passRate: 88.5,
    teacherId: 't1',
    teacherName: 'Mrs. Adeyemi'
  },
  {
    classId: 'cls2',
    className: 'SS 3B',
    level: 'SS 3',
    averageScore: 76.8,
    passRate: 92.3,
    teacherId: 't2',
    teacherName: 'Mr. Okafor'
  }
];

export const mockDisciplinaryCases: DisciplinaryCase[] = [
  {
    id: 'dc1',
    studentName: 'Emeka Johnson',
    admissionNo: 'JSS2/2023/045',
    class: 'JSS 2B',
    incident: 'Fighting during break time',
    date: '2025-01-22',
    severity: 'moderate',
    status: 'pending'
  },
  {
    id: 'dc2',
    studentName: 'Blessing Eze',
    admissionNo: 'SS1/2022/078',
    class: 'SS 1A',
    incident: 'Repeated lateness',
    date: '2025-01-20',
    severity: 'minor',
    status: 'resolved'
  }
];

export const mockTeacherReports: TeacherReport[] = [
  {
    id: 'tr1',
    teacherName: 'Yusuf Abdullahi',
    subject: 'English',
    reportType: 'Term Progress Report',
    dueDate: '2025-01-30',
    status: 'pending'
  },
  {
    id: 'tr2',
    teacherName: 'Funmilayo Adeyemi',
    subject: 'Mathematics',
    reportType: 'Mid-Term Assessment',
    dueDate: '2025-01-25',
    status: 'submitted'
  }
];
