export type ExamBoard = 'jamb' | 'waec' | 'neco' | 'custom';
export type QuestionType = 'objective' | 'theory' | 'essay' | 'comprehension' | 'fill_in_gap';
export type CognitiveLevel = 'knowledge' | 'comprehension' | 'application' | 'analysis';
export type Section = 'A' | 'B' | 'C';
export type ExamType = 'ca1' | 'ca2' | 'mid_term' | 'exam' | 'mock' | 'promotion';

export const EXAM_TYPES: { value: ExamType; label: string }[] = [
  { value: 'ca1', label: 'Continuous Assessment 1 (CA1)' },
  { value: 'ca2', label: 'Continuous Assessment 2 (CA2)' },
  { value: 'mid_term', label: 'Mid-Term Test' },
  { value: 'exam', label: 'End of Term Examination' },
  { value: 'mock', label: 'Mock Examination' },
  { value: 'promotion', label: 'Promotion Examination' },
];

export interface SubQuestion {
  label: string; // e.g. "a", "b", "c"
  text: string;
  marks: number;
  model_answer?: string;
}

export interface QuestionBank {
  id: string;
  school_id: string;
  title: string;
  subject: string;
  class_level: string;
  exam_board: ExamBoard;
  term: string;
  academic_session: string;
  source_document_name: string;
  total_questions: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  exam_type?: string;
  school_name?: string;
  time_allowed?: string;
  instructions?: string;
}

export interface Question {
  id: string;
  bank_id: string;
  school_id: string;
  question_number: number;
  question_text: string;
  question_type: QuestionType;
  option_a: string | null;
  option_b: string | null;
  option_c: string | null;
  option_d: string | null;
  option_e: string | null;
  correct_answer: string | null;
  marks: number;
  cognitive_level: CognitiveLevel;
  section: Section;
  model_answer: string | null;
  created_at: string;
  passage_text?: string | null;
  sub_questions?: SubQuestion[] | null;
}

export interface GeneratePayload {
  documentText: string;
  subject: string;
  classLevel: string;
  examBoard: ExamBoard;
  questionCount: number;
  questionTypes?: QuestionType[];
  sections?: { type: QuestionType; count: number; section: Section }[];
  quality?: 'standard' | 'deep';
}

export interface GeneratedQuestionRaw {
  question_number: number;
  question_text: string;
  question_type: QuestionType;
  option_a?: string;
  option_b?: string;
  option_c?: string;
  option_d?: string;
  option_e?: string;
  correct_answer?: string;
  marks: number;
  cognitive_level: CognitiveLevel;
  section: Section;
  model_answer?: string;
  passage_text?: string;
  sub_questions?: SubQuestion[];
}

export const EXAM_BOARD_CONFIG: Record<ExamBoard, {
  label: string;
  description: string;
  sections: { section: Section; type: QuestionType; label: string }[];
  defaultCount: number;
  optionCount: 5;
}> = {
  jamb: {
    label: 'JAMB (UTME)',
    description: 'Joint Admissions & Matriculation Board — 60 objective questions, options A-E, 60 minutes',
    sections: [{ section: 'A', type: 'objective', label: 'Objectives (A-E)' }],
    defaultCount: 60,
    optionCount: 5,
  },
  waec: {
    label: 'WAEC (WASSCE)',
    description: 'West African Examinations Council — Section A: Objectives, Section B: Theory, Section C: Essay',
    sections: [
      { section: 'A', type: 'objective', label: 'Section A — Objectives (A-E)' },
      { section: 'B', type: 'theory', label: 'Section B — Structured Theory' },
      { section: 'C', type: 'essay', label: 'Section C — Essay' },
    ],
    defaultCount: 50,
    optionCount: 5,
  },
  neco: {
    label: 'NECO (SSCE)',
    description: 'National Examinations Council — Paper 1: Objectives (A-E), Paper 2: Theory/Essay',
    sections: [
      { section: 'A', type: 'objective', label: 'Paper 1 — Objectives (A-E)' },
      { section: 'B', type: 'theory', label: 'Paper 2 — Theory/Essay' },
    ],
    defaultCount: 50,
    optionCount: 5,
  },
  custom: {
    label: 'Custom',
    description: 'Create questions in any format you prefer',
    sections: [
      { section: 'A', type: 'objective', label: 'Objectives' },
      { section: 'B', type: 'theory', label: 'Theory' },
    ],
    defaultCount: 20,
    optionCount: 5,
  },
};

export const NIGERIAN_SUBJECTS = [
  'Mathematics', 'English Language', 'Biology', 'Chemistry', 'Physics',
  'Geography', 'History', 'Civic Education', 'Computer Science',
  'Economics', 'Government', 'Literature in English', 'Agricultural Science',
  'Further Mathematics', 'Technical Drawing', 'Commerce', 'Accounting',
  'Christian Religious Studies', 'Islamic Religious Studies', 'Yoruba',
  'Igbo', 'Hausa', 'French', 'Music', 'Fine Arts', 'Home Economics',
  'Physical Education', 'Health Education',
];

export const CLASS_LEVELS = [
  'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6',
  'JSS 1', 'JSS 2', 'JSS 3',
  'SSS 1', 'SSS 2', 'SSS 3',
];
