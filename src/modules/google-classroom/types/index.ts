// Google Classroom DB Types

export interface GCCourse {
  id: string;
  school_id: string;
  created_by: string;
  name: string;
  section: string;
  description: string;
  room: string;
  course_state: 'active' | 'archived';
  enrollment_code: string;
  student_count: number;
  teacher_count: number;
  created_at: string;
  updated_at: string;
}

export interface GCCoursework {
  id: string;
  school_id: string;
  course_id: string;
  title: string;
  description: string;
  state: 'draft' | 'published' | 'deleted';
  work_type: 'assignment' | 'quiz' | 'question';
  max_points: number;
  due_date: string | null;
  due_time: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  // joined
  course_name?: string;
}

export interface GCAnnouncement {
  id: string;
  school_id: string;
  course_id: string;
  text: string;
  state: 'published' | 'draft' | 'deleted';
  creator_user_id: string;
  creator_name: string;
  created_at: string;
  updated_at: string;
  // joined
  course_name?: string;
}

export interface GCMaterial {
  id: string;
  school_id: string;
  course_id: string;
  title: string;
  description: string;
  material_type: 'file' | 'link' | 'video';
  material_url: string;
  state: 'published' | 'draft' | 'deleted';
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface GCStudent {
  id: string;
  school_id: string;
  course_id: string;
  student_name: string;
  student_email: string;
  created_at: string;
}

export interface GCSubmission {
  id: string;
  school_id: string;
  course_id: string;
  coursework_id: string;
  student_id: string;
  state: 'new' | 'turned_in' | 'returned' | 'graded';
  is_late: boolean;
  assigned_grade: number | null;
  feedback: string;
  submitted_at: string | null;
  graded_at: string | null;
  created_at: string;
  updated_at: string;
  // joined
  student_name?: string;
  student_email?: string;
  coursework_title?: string;
  course_name?: string;
}
