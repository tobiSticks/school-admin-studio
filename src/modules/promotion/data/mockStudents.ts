// Mock student data for demonstration
import { Student } from '../types/student';

const firstNames = [
  'Blessing', 'Emmanuel', 'Chioma', 'Tunde', 'Amina', 'Chidi', 'Fatima', 'Emeka',
  'Aisha', 'Ifeanyi', 'Zainab', 'Kunle', 'Ngozi', 'Abdullahi', 'Ada', 'Ibrahim',
  'Chiamaka', 'Yusuf', 'Chinwe', 'Musa', 'Nneka', 'Sani', 'Adaeze', 'Hassan',
  'Ogechi', 'Aliyu', 'Ifeoma', 'Umar', 'Chinenye', 'Bashir'
];

const lastNames = [
  'Eze', 'Nwosu', 'Okafor', 'Adeyemi', 'Mohammed', 'Obi', 'Ibrahim', 'Okoro',
  'Bello', 'Udo', 'Yusuf', 'Nnamdi', 'Suleiman', 'Anya', 'Ahmad', 'Ibe',
  'Aliyu', 'Chukwu', 'Lawal', 'Eze', 'Musa', 'Dim', 'Hassan', 'Nkem',
  'Usman', 'Ike', 'Abubakar', 'Onu', 'Garba', 'Eze'
];

const recommendations = [
  'Excellent performance, highly recommended for promotion',
  'Strong candidate for promotion',
  'Good academic standing',
  'Needs improvement, conditional promotion recommended',
  'Satisfactory performance',
  'Shows potential with consistent effort',
  'Requires extra support',
  'Demonstrates good progress',
  'Outstanding student',
  'Needs to focus more on studies'
];

const generateStudent = (index: number, className: string): Student => {
  const studentId = `STD${String(index + 1).padStart(3, '0')}`;
  const firstName = firstNames[index % firstNames.length];
  const lastName = lastNames[index % lastNames.length];
  
  // Generate varied scores
  const academicScore = Math.floor(Math.random() * 40) + 55; // 55-95
  const attendancePercentage = Math.floor(Math.random() * 30) + 65; // 65-95
  const behavioralScore = Math.floor(Math.random() * 35) + 60; // 60-95
  
  // Determine promotion status based on academic score
  let promotionStatus: 'promoted' | 'conditional' | 'not_promoted';
  if (academicScore >= 75) {
    promotionStatus = 'promoted';
  } else if (academicScore >= 60) {
    promotionStatus = 'conditional';
  } else {
    promotionStatus = 'not_promoted';
  }
  
  return {
    student_id: studentId,
    first_name: firstName,
    last_name: lastName,
    grade_level: 'JSS 3',
    class_name: className,
    academic_score: academicScore,
    attendance_percentage: attendancePercentage,
    behavioral_score: behavioralScore,
    promotion_status: promotionStatus,
    teacher_recommendation: recommendations[index % recommendations.length]
  };
};

export const mockStudents: Student[] = [
  // JSS 3A - 10 students
  ...Array.from({ length: 10 }, (_, i) => generateStudent(i, 'JSS 3A')),
  // JSS 3B - 10 students
  ...Array.from({ length: 10 }, (_, i) => generateStudent(i + 10, 'JSS 3B')),
  // JSS 3C - 10 students
  ...Array.from({ length: 10 }, (_, i) => generateStudent(i + 20, 'JSS 3C'))
];

export const defaultCriteria = {
  min_academic_score: 60,
  min_attendance_percentage: 75,
  min_behavioral_score: 70
};

// Subject grades for each student
const subjects = ['Mathematics', 'English', 'Biology', 'Chemistry', 'Physics', 'Economics', 'Government', 'Literature'];

const generateGrades = (baseScore: number): Record<string, number> => {
  const grades: Record<string, number> = {};
  subjects.forEach(subject => {
    // Generate grades with some variance around the base score
    const variance = Math.floor(Math.random() * 15) - 7; // -7 to +7
    grades[subject] = Math.max(40, Math.min(100, baseScore + variance));
  });
  return grades;
};

// Generate grades for all 30 students
export const studentSubjectGrades: Record<string, Record<string, number>> = 
  mockStudents.reduce((acc, student) => {
    acc[student.student_id] = generateGrades(student.academic_score);
    return acc;
  }, {} as Record<string, Record<string, number>>);
