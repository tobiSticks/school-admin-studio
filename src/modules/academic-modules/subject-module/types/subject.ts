// Type definitions for the Subject Management Module
// These types ensure type safety across the application

export type EducationalLevel = 'Creche' | 'Nursery' | 'Primary' | 'Secondary';

export type SubjectCategory = 
  | 'Core' 
  | 'Elective' 
  | 'Vocational' 
  | 'Extra-curricular';

export type SecondaryStream = 'Science' | 'Arts' | 'Commercial';

export interface Subject {
  id: string;
  subjectName: string;
  educationalLevel: EducationalLevel;
  category: SubjectCategory;
  stream?: SecondaryStream; // Only for Secondary level
  teacherName: string;
  teacherId?: string;
  subjectCode: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  lastModifiedBy: string;
}

export interface SubjectFormData {
  subjectName: string;
  educationalLevel: EducationalLevel;
  category: SubjectCategory;
  stream?: SecondaryStream;
  teacherName: string;
  subjectCode: string;
  description: string;
}

export interface StaffActivity {
  id: string;
  date: string;
  time: string;
  staffName: string;
  action: string;
  subjectName?: string;
}

export interface DashboardStats {
  totalSubjects: number;
  totalTeachers: number;
  recentActivities: number;
  subjectsByLevel: {
    [key in EducationalLevel]: number;
  };
}
