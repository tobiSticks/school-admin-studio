export interface ExaminationOfficerDashboardStats {
  upcomingExams: number;
  pendingResults: number;
  totalExaminers: number;
  completedExams: number;
}

export interface ExamSchedule {
  id: string;
  examName: string;
  class: string;
  subject: string;
  date: string;
  startTime: string;
  duration: string;
  venue: string;
  invigilator: string;
  totalStudents: number;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
}

export interface ExamResult {
  id: string;
  examName: string;
  class: string;
  subject: string;
  examDate: string;
  totalStudents: number;
  submitted: number;
  graded: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  status: 'pending' | 'grading' | 'completed' | 'published';
}

export interface Invigilator {
  id: string;
  name: string;
  assignedExams: number;
  department: string;
  availability: 'available' | 'assigned' | 'unavailable';
}

export interface ExaminationOfficerPortalContextType {
  stats: ExaminationOfficerDashboardStats;
  examSchedules: ExamSchedule[];
  examResults: ExamResult[];
  invigilators: Invigilator[];
  refreshData: () => void;
}
