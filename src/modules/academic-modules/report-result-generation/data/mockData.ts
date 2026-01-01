import { Subject, StudentResult, ClassResult, StudentScore, getGradeFromScore, getRemarkFromGrade, ComputationLog } from '../types';

// Nigerian school subjects
export const mockSubjects: Subject[] = [
  { id: 'SUB001', code: 'ENG', name: 'English Language', category: 'Core', maxScore: 100 },
  { id: 'SUB002', code: 'MTH', name: 'Mathematics', category: 'Core', maxScore: 100 },
  { id: 'SUB003', code: 'CIV', name: 'Civic Education', category: 'Core', maxScore: 100 },
  { id: 'SUB004', code: 'BST', name: 'Basic Science', category: 'Core', maxScore: 100 },
  { id: 'SUB005', code: 'BTC', name: 'Basic Technology', category: 'Core', maxScore: 100 },
  { id: 'SUB006', code: 'SST', name: 'Social Studies', category: 'Core', maxScore: 100 },
  { id: 'SUB007', code: 'CRS', name: 'Christian Religious Studies', category: 'Core', maxScore: 100 },
  { id: 'SUB008', code: 'PHE', name: 'Physical & Health Education', category: 'Core', maxScore: 100 },
  { id: 'SUB009', code: 'AGR', name: 'Agricultural Science', category: 'Elective', maxScore: 100 },
  { id: 'SUB010', code: 'FRN', name: 'French', category: 'Elective', maxScore: 100 },
  { id: 'SUB011', code: 'PHY', name: 'Physics', category: 'Core', maxScore: 100 },
  { id: 'SUB012', code: 'CHM', name: 'Chemistry', category: 'Core', maxScore: 100 },
  { id: 'SUB013', code: 'BIO', name: 'Biology', category: 'Core', maxScore: 100 },
];

// Classes available for result computation
export const mockClasses = [
  { id: '1', name: 'JSS1A', level: 'JSS1', arm: 'A', classTeacher: 'Mrs. Adebayo Folake', totalStudents: 38 },
  { id: '2', name: 'JSS1B', level: 'JSS1', arm: 'B', classTeacher: 'Mr. Okonkwo Chidi', totalStudents: 35 },
  { id: '3', name: 'JSS2A', level: 'JSS2', arm: 'A', classTeacher: 'Mrs. Johnson Ada', totalStudents: 40 },
  { id: '4', name: 'JSS2B', level: 'JSS2', arm: 'B', classTeacher: 'Mr. Emmanuel Kalu', totalStudents: 37 },
  { id: '5', name: 'JSS3A', level: 'JSS3', arm: 'A', classTeacher: 'Mrs. Olumide Grace', totalStudents: 36 },
  { id: '6', name: 'SS1A', level: 'SS1', arm: 'A', classTeacher: 'Dr. Ibrahim Musa', totalStudents: 33 },
  { id: '7', name: 'SS2A', level: 'SS2', arm: 'A', classTeacher: 'Mr. Adekunle Taiwo', totalStudents: 30 },
  { id: '8', name: 'SS3A', level: 'SS3', arm: 'A', classTeacher: 'Mrs. Nnamdi Helen', totalStudents: 28 },
];

// Generate random scores for a student
const generateStudentScores = (studentId: string, subjects: Subject[]): StudentScore[] => {
  return subjects.map((subject) => {
    const caTest1 = Math.floor(Math.random() * 10) + 5;
    const caTest2 = Math.floor(Math.random() * 10) + 5;
    const assignment = Math.floor(Math.random() * 10) + 3;
    const midTerm = Math.floor(Math.random() * 20) + 10;
    const examScore = Math.floor(Math.random() * 50) + 25;
    const totalScore = caTest1 + caTest2 + assignment + midTerm + examScore;
    const grade = getGradeFromScore(totalScore);
    const remark = getRemarkFromGrade(grade);

    return {
      studentId,
      subjectId: subject.id,
      caTest1,
      caTest2,
      assignment,
      midTerm,
      examScore,
      totalScore,
      grade,
      remark,
    };
  });
};

// Generate students for a class
export const generateClassStudents = (classId: string, className: string, count: number): StudentResult[] => {
  const firstNames = ['Adeyemi', 'Chioma', 'Fatima', 'Emeka', 'Blessing', 'Ibrahim', 'Aisha', 'Chinedu', 'Grace', 'Oluwaseun',
    'Ngozi', 'Yusuf', 'Ebere', 'Tunde', 'Halima', 'Obinna', 'Funke', 'Musa', 'Chiamaka', 'Segun'];
  const lastNames = ['Okafor', 'Johnson', 'Mohammed', 'Adebayo', 'Nnamdi', 'Ibrahim', 'Eze', 'Bello', 'Okonkwo', 'Aliyu',
    'Achebe', 'Danjuma', 'Okoro', 'Lawal', 'Umeh', 'Garba', 'Onuoha', 'Abubakar', 'Nwosu', 'Suleiman'];

  const subjectsForClass = className.startsWith('SS') 
    ? mockSubjects.filter(s => ['ENG', 'MTH', 'PHY', 'CHM', 'BIO', 'CIV', 'AGR'].includes(s.code))
    : mockSubjects.filter(s => ['ENG', 'MTH', 'BST', 'BTC', 'SST', 'CRS', 'PHE', 'CIV'].includes(s.code));

  const students: StudentResult[] = [];

  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const studentName = `${lastName} ${firstName}`;
    const admissionNumber = `ADM/2024/${String(i + 1).padStart(3, '0')}`;
    const studentId = `STU${classId}${String(i + 1).padStart(3, '0')}`;

    const scores = generateStudentScores(studentId, subjectsForClass);
    const totalObtained = scores.reduce((sum, s) => sum + s.totalScore, 0);
    const totalObtainable = scores.length * 100;
    const averageScore = totalObtained / scores.length;

    students.push({
      id: `RES${classId}${String(i + 1).padStart(3, '0')}`,
      studentId,
      studentName,
      admissionNumber,
      classId,
      className,
      term: 'First Term',
      academicYear: '2024/2025',
      scores,
      totalObtained,
      totalObtainable,
      averageScore,
      position: 0, // Will be calculated
      totalStudents: count,
      attendance: Math.floor(Math.random() * 15) + 85,
      teacherComment: '',
      principalComment: '',
      status: 'pending',
    });
  }

  // Calculate positions
  students.sort((a, b) => b.averageScore - a.averageScore);
  students.forEach((student, index) => {
    student.position = index + 1;
  });

  return students;
};

// Pre-generated student results for each class
export const mockStudentResults: Record<string, StudentResult[]> = {};
mockClasses.forEach((cls) => {
  mockStudentResults[cls.id] = generateClassStudents(cls.id, cls.name, cls.totalStudents);
});

// Generate class results
export const generateClassResult = (classId: string): ClassResult => {
  const cls = mockClasses.find(c => c.id === classId);
  if (!cls) throw new Error('Class not found');

  const students = mockStudentResults[classId] || [];
  const averages = students.map(s => s.averageScore);
  const classAverage = averages.length > 0 ? averages.reduce((a, b) => a + b, 0) / averages.length : 0;
  const highestScore = averages.length > 0 ? Math.max(...averages) : 0;
  const lowestScore = averages.length > 0 ? Math.min(...averages) : 0;
  const passRate = averages.length > 0 ? (averages.filter(a => a >= 50).length / averages.length) * 100 : 0;

  return {
    id: `CR${classId}`,
    classId,
    className: cls.name,
    classTeacher: cls.classTeacher,
    term: 'First Term',
    academicYear: '2024/2025',
    totalStudents: cls.totalStudents,
    computedStudents: students.filter(s => s.status === 'computed').length,
    classAverage,
    highestScore,
    lowestScore,
    passRate,
    subjectPerformance: [],
    status: 'pending',
  };
};

export const mockClassResults: ClassResult[] = mockClasses.map(cls => generateClassResult(cls.id));

export const mockComputationLogs: ComputationLog[] = [
  {
    id: 'LOG001',
    classId: '1',
    className: 'JSS1A',
    action: 'computed',
    performedBy: 'Admin User',
    timestamp: '2024-12-20T10:30:00',
    details: 'Computed results for 38 students',
  },
  {
    id: 'LOG002',
    classId: '3',
    className: 'JSS2A',
    action: 'approved',
    performedBy: 'Principal',
    timestamp: '2024-12-19T15:45:00',
    details: 'Approved class results for publication',
  },
];
