import { ExaminationOfficerDashboardStats, ExamSchedule, ExamResult, Invigilator } from '../types';

export const mockStats: ExaminationOfficerDashboardStats = {
  upcomingExams: 18,
  pendingResults: 12,
  totalExaminers: 45,
  completedExams: 24
};

export const mockExamSchedules: ExamSchedule[] = [
  {
    id: 'exam1',
    examName: 'Mid-Term Test',
    class: 'JSS 1A',
    subject: 'Mathematics',
    date: '2025-02-05',
    startTime: '09:00',
    duration: '1 hour',
    venue: 'Exam Hall A',
    invigilator: 'Mrs. Adeyemi',
    totalStudents: 35,
    status: 'scheduled'
  },
  {
    id: 'exam2',
    examName: 'Mid-Term Test',
    class: 'JSS 2B',
    subject: 'English',
    date: '2025-02-05',
    startTime: '11:00',
    duration: '1 hour',
    venue: 'Exam Hall B',
    invigilator: 'Mr. Abdullahi',
    totalStudents: 32,
    status: 'scheduled'
  }
];

export const mockExamResults: ExamResult[] = [
  {
    id: 'res1',
    examName: 'First CA Test',
    class: 'JSS 1A',
    subject: 'Mathematics',
    examDate: '2025-01-15',
    totalStudents: 35,
    submitted: 35,
    graded: 35,
    averageScore: 68.5,
    highestScore: 95,
    lowestScore: 42,
    status: 'completed'
  },
  {
    id: 'res2',
    examName: 'First CA Test',
    class: 'JSS 2B',
    subject: 'English',
    examDate: '2025-01-16',
    totalStudents: 32,
    submitted: 32,
    graded: 28,
    averageScore: 71.2,
    highestScore: 88,
    lowestScore: 48,
    status: 'grading'
  }
];

export const mockInvigilators: Invigilator[] = [
  {
    id: 'inv1',
    name: 'Mrs. Funmilayo Adeyemi',
    assignedExams: 3,
    department: 'Mathematics',
    availability: 'assigned'
  },
  {
    id: 'inv2',
    name: 'Mr. Yusuf Abdullahi',
    assignedExams: 2,
    department: 'English',
    availability: 'assigned'
  }
];
