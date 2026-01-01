export interface AcademicCoordinatorDashboardStats {
  totalPrograms: number;
  activeTeachers: number;
  pendingCurriculum: number;
  upcomingEvaluations: number;
}

export interface CurriculumPlan {
  id: string;
  subject: string;
  class: string;
  term: string;
  totalTopics: number;
  completedTopics: number;
  progress: number;
  assignedTeacher: string;
  status: 'on-track' | 'delayed' | 'completed';
}

export interface TeacherEvaluation {
  id: string;
  teacherName: string;
  department: string;
  evaluationType: 'classroom-observation' | 'student-feedback' | 'peer-review';
  scheduledDate: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  rating?: number;
}

export interface AcademicReport {
  id: string;
  title: string;
  type: 'performance' | 'curriculum' | 'assessment';
  term: string;
  generatedDate: string;
  summary: string;
}

export interface AcademicCoordinatorPortalContextType {
  stats: AcademicCoordinatorDashboardStats;
  curriculumPlans: CurriculumPlan[];
  teacherEvaluations: TeacherEvaluation[];
  reports: AcademicReport[];
  refreshData: () => void;
}
