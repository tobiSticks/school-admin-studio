// Type definitions for student promotion module

export type PromotionStatus = 'not_promoted' | 'promoted' | 'conditional' | 'reversed';

export interface Student {
  student_id: string;
  first_name: string;
  last_name: string;
  grade_level: string;
  class_name: string;
  academic_score: number;
  attendance_percentage: number;
  behavioral_score: number;
  promotion_status: PromotionStatus;
  teacher_recommendation?: string;
  timestamp?: string;
  staff_details?: StaffDetails;
  archived?: boolean;
}

export interface StaffDetails {
  staff_id: string;
  staff_name: string;
  role: string;
  action: string;
  timestamp: string;
}

export interface PromotionCriteria {
  min_academic_score: number;
  min_attendance_percentage: number;
  min_behavioral_score: number;
}

export interface PromotionAction {
  student_id: string;
  action_type: 'promote' | 'reverse' | 'conditional';
  reason?: string;
  staff_details: StaffDetails;
}
