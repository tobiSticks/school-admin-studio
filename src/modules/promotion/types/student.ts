// Type definitions for student promotion module

export type PromotionStatus = 'not_promoted' | 'promoted' | 'conditional' | 'reversed';

export interface PromotionSession {
  id: string;
  school_id: string;
  academic_year: string;
  term: string;
  status: 'draft' | 'active' | 'completed' | 'locked';
  min_academic_score: number;
  min_attendance_percentage: number;
  min_behavioral_score: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface PromotionRecord {
  id: string;
  session_id: string;
  school_id: string;
  student_id: string;
  student_name: string;
  current_class: string;
  promoted_to_class: string | null;
  academic_score: number;
  attendance_percentage: number;
  behavioral_score: number;
  promotion_status: PromotionStatus;
  promotion_method: 'manual' | 'automatic';
  teacher_recommendation: string | null;
  reason: string | null;
  promoted_by: string | null;
  promoted_by_name: string | null;
  promoted_at: string | null;
  reversed_by: string | null;
  reversed_by_name: string | null;
  reversed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClassPromotionMap {
  id: string;
  school_id: string;
  from_class: string;
  to_class: string;
  order_index: number;
  created_at: string;
}

export interface EnrolledStudent {
  id: string;
  school_id: string;
  first_name: string;
  surname: string;
  middle_name: string;
  class_sought: string;
  sex: string;
  auto_admission_number: string;
  manual_admission_number: string;
  previous_class?: string | null;
}
