/**
 * Class Module Type Definitions
 * Comprehensive class management for Nigerian schools
 */

export type ClassLevel = 'JSS1' | 'JSS2' | 'JSS3' | 'SS1' | 'SS2' | 'SS3' | 'Primary1' | 'Primary2' | 'Primary3' | 'Primary4' | 'Primary5' | 'Primary6';
export type ClassArm = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type ClassStream = 'Science' | 'Art' | 'Commercial' | 'General';
export type SessionStatus = 'active' | 'completed' | 'upcoming';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface Class {
  id: string;
  name: string; // e.g., "JSS1A"
  level: ClassLevel;
  arm: ClassArm;
  stream?: ClassStream;
  capacity: number;
  currentEnrollment: number;
  classTeacherId: string;
  classTeacherName: string;
  academicYear: string;
  term: 'First Term' | 'Second Term' | 'Third Term';
  classroom: string;
  timetableId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ClassStudent {
  id: string;
  studentId: string;
  studentName: string;
  admissionNumber: string;
  classId: string;
  className: string;
  rollNumber: number;
  gender: 'Male' | 'Female';
  dateOfBirth: string;
  parentName: string;
  parentPhone: string;
  enrollmentDate: string;
  status: 'active' | 'suspended' | 'transferred' | 'graduated';
  averageScore?: number;
  attendance?: number;
}

export interface ClassTeacher {
  id: string;
  teacherId: string;
  name: string;
  email: string;
  phone: string;
  qualification: string;
  specialization: string;
  yearsOfExperience: number;
  assignedClasses: string[];
  subjectsTaught: string[];
  status: 'active' | 'on_leave' | 'inactive';
}

export interface ClassSubject {
  id: string;
  classId: string;
  subjectCode: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  periodsPerWeek: number;
  textbook?: string;
  syllabus?: string;
}

export interface ClassAttendance {
  id: string;
  classId: string;
  date: string;
  totalStudents: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  attendanceRate: number;
  recordedBy: string;
  recordedAt: string;
}

export interface ClassSchedule {
  id: string;
  classId: string;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  period: number;
  startTime: string;
  endTime: string;
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  room: string;
}

export interface ClassPerformance {
  classId: string;
  className: string;
  term: string;
  academicYear: string;
  totalStudents: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
  subjectPerformance: {
    subjectName: string;
    averageScore: number;
    passRate: number;
  }[];
}

export interface ClassStatistics {
  totalClasses: number;
  totalStudents: number;
  totalTeachers: number;
  averageClassSize: number;
  averageAttendance: number;
  classDistribution: {
    level: string;
    count: number;
  }[];
  performanceSummary: {
    excellent: number;
    good: number;
    average: number;
    belowAverage: number;
  };
}

export interface ClassActivity {
  id: string;
  classId: string;
  className: string;
  activityType: 'enrollment' | 'transfer' | 'promotion' | 'suspension' | 'graduation' | 'teacher_assignment' | 'performance_update';
  description: string;
  performedBy: string;
  timestamp: string;
  details?: string;
}
