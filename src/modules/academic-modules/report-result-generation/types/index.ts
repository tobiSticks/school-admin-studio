/**
 * Result & Report Generation Module Types
 * Comprehensive types for academic result computation
 */

export type GradeScale = 'A1' | 'B2' | 'B3' | 'C4' | 'C5' | 'C6' | 'D7' | 'E8' | 'F9';
export type PerformanceLevel = 'Excellent' | 'Very Good' | 'Good' | 'Credit' | 'Pass' | 'Fail';
export type Term = 'First Term' | 'Second Term' | 'Third Term';
export type ComputationStatus = 'pending' | 'in_progress' | 'computed' | 'approved' | 'published';

export interface Subject {
  id: string;
  code: string;
  name: string;
  category: 'Core' | 'Elective' | 'Vocational';
  maxScore: number;
}

export interface StudentScore {
  studentId: string;
  subjectId: string;
  caTest1: number;      // First CA Test (typically 10-20%)
  caTest2: number;      // Second CA Test (typically 10-20%)
  assignment: number;   // Assignment score (typically 10%)
  midTerm: number;      // Mid-term exam (typically 20%)
  examScore: number;    // Final exam (typically 40-50%)
  totalScore: number;
  grade: GradeScale;
  remark: string;
}

export interface StudentResult {
  id: string;
  studentId: string;
  studentName: string;
  admissionNumber: string;
  classId: string;
  className: string;
  term: Term;
  academicYear: string;
  scores: StudentScore[];
  totalObtained: number;
  totalObtainable: number;
  averageScore: number;
  position: number;
  totalStudents: number;
  attendance: number;
  teacherComment: string;
  principalComment: string;
  status: ComputationStatus;
  computedAt?: string;
  computedBy?: string;
}

export interface ClassResult {
  id: string;
  classId: string;
  className: string;
  classTeacher: string;
  term: Term;
  academicYear: string;
  totalStudents: number;
  computedStudents: number;
  classAverage: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
  subjectPerformance: SubjectPerformance[];
  status: ComputationStatus;
  computedAt?: string;
  computedBy?: string;
}

export interface SubjectPerformance {
  subjectId: string;
  subjectName: string;
  classAverage: number;
  highestScore: number;
  lowestScore: number;
  passRate: number;
  gradeDistribution: GradeDistribution;
}

export interface GradeDistribution {
  A1: number;
  B2: number;
  B3: number;
  C4: number;
  C5: number;
  C6: number;
  D7: number;
  E8: number;
  F9: number;
}

export interface GradingConfig {
  A1: { min: number; max: number; remark: string };
  B2: { min: number; max: number; remark: string };
  B3: { min: number; max: number; remark: string };
  C4: { min: number; max: number; remark: string };
  C5: { min: number; max: number; remark: string };
  C6: { min: number; max: number; remark: string };
  D7: { min: number; max: number; remark: string };
  E8: { min: number; max: number; remark: string };
  F9: { min: number; max: number; remark: string };
}

export interface ScoreWeightConfig {
  caTest1: number;
  caTest2: number;
  assignment: number;
  midTerm: number;
  examScore: number;
}

export interface ResultSettings {
  gradingConfig: GradingConfig;
  scoreWeights: ScoreWeightConfig;
  passMarkPercentage: number;
  showPosition: boolean;
  showClassAverage: boolean;
}

export interface ComputationLog {
  id: string;
  classId: string;
  className: string;
  action: 'computed' | 'approved' | 'published' | 'reverted';
  performedBy: string;
  timestamp: string;
  details: string;
}

// Default grading configuration (Nigerian WAEC standard)
export const DEFAULT_GRADING_CONFIG: GradingConfig = {
  A1: { min: 75, max: 100, remark: 'Excellent' },
  B2: { min: 70, max: 74, remark: 'Very Good' },
  B3: { min: 65, max: 69, remark: 'Good' },
  C4: { min: 60, max: 64, remark: 'Credit' },
  C5: { min: 55, max: 59, remark: 'Credit' },
  C6: { min: 50, max: 54, remark: 'Credit' },
  D7: { min: 45, max: 49, remark: 'Pass' },
  E8: { min: 40, max: 44, remark: 'Pass' },
  F9: { min: 0, max: 39, remark: 'Fail' },
};

export const DEFAULT_SCORE_WEIGHTS: ScoreWeightConfig = {
  caTest1: 10,
  caTest2: 10,
  assignment: 10,
  midTerm: 20,
  examScore: 50,
};

export const getGradeFromScore = (score: number, config: GradingConfig = DEFAULT_GRADING_CONFIG): GradeScale => {
  if (score >= config.A1.min) return 'A1';
  if (score >= config.B2.min) return 'B2';
  if (score >= config.B3.min) return 'B3';
  if (score >= config.C4.min) return 'C4';
  if (score >= config.C5.min) return 'C5';
  if (score >= config.C6.min) return 'C6';
  if (score >= config.D7.min) return 'D7';
  if (score >= config.E8.min) return 'E8';
  return 'F9';
};

export const getRemarkFromGrade = (grade: GradeScale, config: GradingConfig = DEFAULT_GRADING_CONFIG): string => {
  return config[grade].remark;
};

export const getGradeColor = (grade: GradeScale): string => {
  const colors: Record<GradeScale, string> = {
    A1: 'text-green-600 bg-green-100',
    B2: 'text-green-500 bg-green-50',
    B3: 'text-blue-600 bg-blue-100',
    C4: 'text-blue-500 bg-blue-50',
    C5: 'text-yellow-600 bg-yellow-100',
    C6: 'text-yellow-500 bg-yellow-50',
    D7: 'text-orange-600 bg-orange-100',
    E8: 'text-orange-500 bg-orange-50',
    F9: 'text-red-600 bg-red-100',
  };
  return colors[grade];
};
