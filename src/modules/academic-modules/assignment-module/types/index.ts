export type AssignmentStatus = 'draft' | 'published' | 'closed';
export type SubmissionStatus = 'not_started' | 'in_progress' | 'submitted' | 'graded' | 'auto_submitted';
export type QuestionType = 'objective' | 'theory';

export interface Question {
  id: string;
  type: QuestionType;
  question: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  optionE?: string;
  correctAnswer?: 'A' | 'B' | 'C' | 'D' | 'E'; // For objective questions
  points: number;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  subject: string;
  class: string;
  teacherId: string;
  teacherName: string;
  dueDate: string;
  duration: number; // in minutes
  totalPoints: number;
  questions: Question[];
  status: AssignmentStatus;
  createdAt: string;
}

export interface StudentAnswer {
  questionId: string;
  answer: string;
}

export interface Submission {
  id: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  studentClass: string;
  answers: StudentAnswer[];
  startedAt: string;
  submittedAt?: string;
  status: SubmissionStatus;
  score?: number;
  feedback?: string;
}

export interface AssignmentContextType {
  assignments: Assignment[];
  submissions: Submission[];
  currentUserRole: 'student' | 'teacher';
  currentUserId: string;
  currentUserClass: string;
  teacherSubject?: string; // The subject this teacher teaches
  teacherClasses?: string[]; // The classes this teacher is assigned to
  getAssignmentsForClass: (className: string) => Assignment[];
  getStudentSubmission: (assignmentId: string, studentId: string) => Submission | undefined;
  startAssignment: (assignmentId: string) => void;
  submitAssignment: (assignmentId: string, answers: StudentAnswer[]) => void;
  createAssignment: (assignment: Omit<Assignment, 'id' | 'createdAt'>) => void;
  gradeSubmission: (submissionId: string, score: number, feedback: string) => void;
}
