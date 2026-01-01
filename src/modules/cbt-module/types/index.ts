export type ExamStatus = 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled';
export type SubmissionStatus = 'not_started' | 'in_progress' | 'submitted' | 'auto_submitted' | 'graded';
export type QuestionType = 'objective' | 'theory';
export type ExamType = 'exam' | 'test' | 'quiz';

export interface CBTQuestion {
  id: string;
  type: QuestionType;
  question: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  optionE?: string;
  correctAnswer?: 'A' | 'B' | 'C' | 'D' | 'E';
  points: number;
  imageUrl?: string;
}

export interface CBTExam {
  id: string;
  title: string;
  description: string;
  instructions: string;
  subject: string;
  class: string;
  examType: ExamType;
  teacherId: string;
  teacherName: string;
  scheduledDate: string;
  scheduledTime: string;
  duration: number; // in minutes
  totalPoints: number;
  passingScore: number;
  questions: CBTQuestion[];
  status: ExamStatus;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  showResultsImmediately: boolean;
  allowReview: boolean;
  maxAttempts: number;
  createdAt: string;
  createdBy: string;
  createdByName: string;
  updatedAt?: string;
  updatedBy?: string;
  updatedByName?: string;
}

export interface StudentAnswer {
  questionId: string;
  answer: string;
  timeSpent?: number; // seconds spent on this question
}

export interface CBTSubmission {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  studentClass: string;
  admissionNumber: string;
  answers: StudentAnswer[];
  startedAt: string;
  submittedAt?: string;
  status: SubmissionStatus;
  objectiveScore?: number;
  theoryScore?: number;
  totalScore?: number;
  percentage?: number;
  grade?: string;
  feedback?: string;
  attemptNumber: number;
  ipAddress?: string;
  browserInfo?: string;
}

export interface CBTContextType {
  exams: CBTExam[];
  submissions: CBTSubmission[];
  currentUserRole: 'student' | 'teacher' | 'admin';
  currentUserId: string;
  currentUserName: string;
  currentUserClass: string;
  currentUserAdmissionNumber: string;
  teacherSubject?: string;
  teacherClasses?: string[];
  
  // Exam operations
  getExamsForClass: (className: string) => CBTExam[];
  getActiveExams: () => CBTExam[];
  getExamById: (examId: string) => CBTExam | undefined;
  createExam: (exam: Omit<CBTExam, 'id' | 'createdAt' | 'createdBy' | 'createdByName' | 'updatedAt' | 'updatedBy' | 'updatedByName'>) => void;
  updateExam: (examId: string, updates: Partial<CBTExam>) => void;
  deleteExam: (examId: string) => void;
  publishExam: (examId: string) => void;
  
  // Submission operations
  getStudentSubmission: (examId: string, studentId: string) => CBTSubmission | undefined;
  getSubmissionsForExam: (examId: string) => CBTSubmission[];
  startExam: (examId: string) => void;
  submitExam: (examId: string, answers: StudentAnswer[], isAutoSubmit?: boolean) => void;
  gradeTheoryQuestion: (submissionId: string, questionId: string, score: number) => void;
  finalizeGrading: (submissionId: string, feedback: string) => void;
}
