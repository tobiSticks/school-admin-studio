import { AcademicCoordinatorDashboardStats, CurriculumPlan, TeacherEvaluation, AcademicReport } from '../types';

export const mockStats: AcademicCoordinatorDashboardStats = {
  totalPrograms: 48,
  activeTeachers: 68,
  pendingCurriculum: 8,
  upcomingEvaluations: 12
};

export const mockCurriculumPlans: CurriculumPlan[] = [
  {
    id: 'cur1',
    subject: 'Mathematics',
    class: 'JSS 1',
    term: 'Second Term 2024/2025',
    totalTopics: 15,
    completedTopics: 10,
    progress: 66.7,
    assignedTeacher: 'Mrs. Funmilayo Adeyemi',
    status: 'on-track'
  },
  {
    id: 'cur2',
    subject: 'English Language',
    class: 'JSS 2',
    term: 'Second Term 2024/2025',
    totalTopics: 12,
    completedTopics: 7,
    progress: 58.3,
    assignedTeacher: 'Mr. Yusuf Abdullahi',
    status: 'delayed'
  }
];

export const mockTeacherEvaluations: TeacherEvaluation[] = [
  {
    id: 'eval1',
    teacherName: 'Funmilayo Adeyemi',
    department: 'Mathematics',
    evaluationType: 'classroom-observation',
    scheduledDate: '2025-01-28',
    status: 'scheduled'
  },
  {
    id: 'eval2',
    teacherName: 'Yusuf Abdullahi',
    department: 'English',
    evaluationType: 'student-feedback',
    scheduledDate: '2025-01-25',
    status: 'completed',
    rating: 4.6
  }
];

export const mockReports: AcademicReport[] = [
  {
    id: 'rep1',
    title: 'First Term Academic Performance Analysis',
    type: 'performance',
    term: 'First Term 2024/2025',
    generatedDate: '2024-12-15',
    summary: 'Overall performance shows 12% improvement compared to previous term'
  },
  {
    id: 'rep2',
    title: 'Curriculum Implementation Review',
    type: 'curriculum',
    term: 'Second Term 2024/2025',
    generatedDate: '2025-01-20',
    summary: 'Most departments are on track with curriculum delivery'
  }
];
