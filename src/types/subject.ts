/**
 * Subject Module Type Definitions
 * Created: 2025-11-09
 * Defines all TypeScript interfaces and types for the Subject Management module
 */

export interface Subject {
  id: string;
  subjectCode: string;
  subjectName: string;
  educationalLevel: string;
  category: string;
  stream?: string;
  teacherName: string;
  teacherId?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
  lastModifiedBy?: string;
}

export interface DashboardStats {
  totalSubjects: number;
  totalTeachers: number;
  recentActivities: number;
  subjectsByLevel: Record<string, number>;
}

export interface FilterOptions {
  level: string;
  category: string;
  stream: string;
  searchTerm: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  subjectName: string;
  userName: string;
  timestamp: string;
  details?: string;
}

export type EducationalLevel = string;
export type SubjectCategory = string;
export type SecondaryStream = string;

export interface SubjectFormData {
  subjectCode: string;
  subjectName: string;
  educationalLevel: string;
  category: string;
  stream?: string;
  teacherName: string;
  teacherId?: string;
  description?: string;
}

export interface StaffActivity {
  id: string;
  staffName: string;
  action: string;
  timestamp?: string;
  date: string;
  time: string;
  subjectName?: string;
  details?: string;
}
