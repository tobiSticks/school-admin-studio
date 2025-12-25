/**
 * Teacher-specific types for Result & Report Portal
 */

export interface Teacher {
  id: string;
  name: string;
  staffId: string;
  email: string;
  role: 'class_teacher' | 'subject_teacher' | 'hod' | 'admin';
}

export interface TeacherSubjectAssignment {
  id: string;
  teacherId: string;
  teacherName: string;
  subjectId: string;
  subjectName: string;
  classId: string;
  className: string;
  academicYear: string;
  term: string;
}

export interface TeacherClassAssignment {
  id: string;
  teacherId: string;
  teacherName: string;
  classId: string;
  className: string;
  isClassTeacher: boolean;
  subjects: {
    subjectId: string;
    subjectName: string;
  }[];
}

export interface ScoreEntry {
  studentId: string;
  studentName: string;
  admissionNumber: string;
  caTest1: number;
  caTest2: number;
  assignment: number;
  midTerm: number;
  examScore: number;
  totalScore: number;
  isSaved: boolean;
}
