export type AssignmentStatus = 'draft' | 'published' | 'closed';
export type SubmissionStatus = 'not_started' | 'in_progress' | 'submitted' | 'graded' | 'auto_submitted';
export type QuestionType = 'objective' | 'theory' | 'fill_in_gap';
export type AssignmentCategory = 'homework' | 'classwork' | 'test' | 'project';

export interface AssignmentQuestion {
  id: string;
  assignment_id: string;
  school_id: string;
  question_number: number;
  question_type: QuestionType;
  question_text: string;
  option_a?: string | null;
  option_b?: string | null;
  option_c?: string | null;
  option_d?: string | null;
  option_e?: string | null;
  correct_answer?: string | null;
  marks: number;
  created_at: string;
}

export interface Assignment {
  id: string;
  school_id: string;
  title: string;
  description: string;
  subject: string;
  class_level: string;
  class_arm: string;
  teacher_id: string;
  teacher_name: string;
  due_date: string;
  duration_minutes: number;
  total_marks: number;
  category: AssignmentCategory;
  term: string;
  academic_session: string;
  allow_late_submission: boolean;
  late_penalty_percent: number;
  status: AssignmentStatus;
  attachment_urls: string[];
  instructions: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  // Joined data
  questions?: AssignmentQuestion[];
}

export interface StudentAnswer {
  questionId: string;
  answer: string;
}

export interface AssignmentSubmission {
  id: string;
  assignment_id: string;
  school_id: string;
  student_id: string;
  student_name: string;
  student_class: string;
  answers: StudentAnswer[];
  started_at: string;
  submitted_at?: string | null;
  is_late: boolean;
  auto_score?: number | null;
  manual_score?: number | null;
  total_score?: number | null;
  feedback: string;
  status: SubmissionStatus;
  graded_by?: string | null;
  graded_by_name?: string | null;
  graded_at?: string | null;
  attachment_urls: string[];
  created_at: string;
}

// Legacy aliases for backward compatibility during migration
export type Question = AssignmentQuestion;
export type Submission = AssignmentSubmission;

// Nigerian school constants
export const NIGERIAN_CLASSES = [
  'JSS 1', 'JSS 2', 'JSS 3',
  'SS 1', 'SS 2', 'SS 3',
];

export const CLASS_ARMS = ['A', 'B', 'C', 'D', 'E', 'F'];

export const NIGERIAN_SUBJECTS = [
  'Mathematics', 'English Language', 'Basic Science', 'Basic Technology',
  'Social Studies', 'Civic Education', 'Christian Religious Studies',
  'Islamic Religious Studies', 'French', 'Yoruba', 'Igbo', 'Hausa',
  'Agricultural Science', 'Business Studies', 'Home Economics',
  'Computer Studies', 'Physical & Health Education', 'Fine Arts',
  'Music', 'History', 'Geography', 'Economics', 'Government',
  'Literature in English', 'Biology', 'Chemistry', 'Physics',
  'Further Mathematics', 'Technical Drawing', 'Food & Nutrition',
  'Financial Accounting', 'Commerce', 'Data Processing',
];

export const TERMS = ['1st Term', '2nd Term', '3rd Term'];

export const ASSIGNMENT_CATEGORIES: { value: AssignmentCategory; label: string }[] = [
  { value: 'homework', label: 'Homework' },
  { value: 'classwork', label: 'Classwork' },
  { value: 'test', label: 'Test' },
  { value: 'project', label: 'Project' },
];
