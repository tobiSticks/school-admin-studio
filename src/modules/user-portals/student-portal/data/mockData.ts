import {
  StudentProfile,
  StudentDashboardStats,
  AcademicResult,
  Assignment,
  Exam,
  AttendanceRecord,
  AttendanceSummary,
  TimetableSlot,
  TeacherMessage,
  LibraryRecord,
  FeeRecord,
  Event,
} from '../types';

export const mockStudentProfile: StudentProfile = {
  id: '1',
  studentId: 'STU/2023/001',
  name: 'Chioma Adeyemi',
  class: 'JSS 3',
  section: 'A',
  rollNumber: '15',
  profileImage: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Chioma',
  dateOfBirth: '2008-05-15',
  gender: 'Female',
  bloodGroup: 'O+',
  address: '25 Lagos Street, Ikeja, Lagos State',
  email: 'chioma.adeyemi@school.edu.ng',
  phone: '+234 803 456 7890',
  guardianName: 'Mr. Adeyemi Olusegun',
  guardianPhone: '+234 802 345 6789',
  admissionDate: '2021-09-01',
  academicYear: '2023/2024',
};

export const mockDashboardStats: StudentDashboardStats = {
  attendanceRate: 94.5,
  averageGrade: 78.5,
  pendingAssignments: 3,
  upcomingExams: 5,
};

export const mockAcademicResults: AcademicResult[] = [
  {
    id: '1',
    term: 'First Term',
    academicYear: '2023/2024',
    subjects: [
      {
        subject: 'Mathematics',
        ca1: 18,
        ca2: 20,
        exam: 65,
        total: 103,
        grade: 'A1',
        teacherRemark: 'Excellent performance',
      },
      {
        subject: 'English Language',
        ca1: 16,
        ca2: 18,
        exam: 58,
        total: 92,
        grade: 'B2',
        teacherRemark: 'Good work, needs improvement in comprehension',
      },
      {
        subject: 'Basic Science',
        ca1: 15,
        ca2: 17,
        exam: 54,
        total: 86,
        grade: 'B2',
        teacherRemark: 'Very good understanding',
      },
    ],
    overallScore: 93.7,
    overallGrade: 'B2',
    position: 5,
    totalStudents: 45,
    classTeacherRemark: 'Chioma is a dedicated student with excellent potential. Keep up the good work!',
    principalRemark: 'Well done. Continue to strive for excellence.',
  },
];

export const mockAssignments: Assignment[] = [
  {
    id: '1',
    subject: 'Mathematics',
    title: 'Algebra Practice Problems',
    description: 'Solve questions 1-20 from the textbook chapter 5',
    dueDate: '2024-02-15',
    status: 'Pending',
    totalMarks: 20,
    teacher: 'Mr. Okonkwo',
  },
  {
    id: '2',
    subject: 'English Language',
    title: 'Essay Writing: My Future Career',
    description: 'Write a 300-word essay about your future career aspirations',
    dueDate: '2024-02-18',
    status: 'Pending',
    totalMarks: 25,
    teacher: 'Mrs. Ibrahim',
  },
  {
    id: '3',
    subject: 'Basic Science',
    title: 'Photosynthesis Diagram',
    description: 'Draw and label a detailed diagram of photosynthesis',
    dueDate: '2024-02-20',
    submissionDate: '2024-02-19',
    status: 'Graded',
    score: 22,
    totalMarks: 25,
    teacher: 'Mr. Eze',
  },
];

export const mockExams: Exam[] = [
  {
    id: '1',
    subject: 'Mathematics',
    title: 'Mid-Term Examination',
    date: '2024-02-25',
    time: '09:00',
    duration: '2 hours',
    venue: 'Exam Hall A',
    totalMarks: 100,
    topics: ['Algebra', 'Geometry', 'Statistics'],
    instructions: 'Answer all questions. Calculators are not allowed.',
  },
  {
    id: '2',
    subject: 'English Language',
    title: 'Mid-Term Examination',
    date: '2024-02-26',
    time: '09:00',
    duration: '2 hours',
    venue: 'Exam Hall B',
    totalMarks: 100,
    topics: ['Comprehension', 'Essay Writing', 'Grammar'],
    instructions: 'Answer all sections. Write legibly.',
  },
];

export const mockAttendanceRecords: AttendanceRecord[] = [
  { date: '2024-02-01', status: 'Present' },
  { date: '2024-02-02', status: 'Present' },
  { date: '2024-02-05', status: 'Late', remarks: 'Traffic delay' },
  { date: '2024-02-06', status: 'Present' },
  { date: '2024-02-07', status: 'Present' },
  { date: '2024-02-08', status: 'Absent', remarks: 'Medical appointment' },
  { date: '2024-02-09', status: 'Present' },
  { date: '2024-02-12', status: 'Present' },
];

export const mockAttendanceSummary: AttendanceSummary = {
  totalDays: 120,
  present: 108,
  absent: 5,
  late: 7,
  excused: 5,
  percentage: 94.5,
};

export const mockTimetable: TimetableSlot[] = [
  // Monday
  { day: 'Monday', time: '08:00-09:00', subject: 'Mathematics', teacher: 'Mr. Okonkwo', room: 'Room 101' },
  { day: 'Monday', time: '09:00-10:00', subject: 'English Language', teacher: 'Mrs. Ibrahim', room: 'Room 102' },
  { day: 'Monday', time: '10:00-11:00', subject: 'Basic Science', teacher: 'Mr. Eze', room: 'Lab 1' },
  { day: 'Monday', time: '11:30-12:30', subject: 'Social Studies', teacher: 'Mrs. Musa', room: 'Room 103' },
  { day: 'Monday', time: '12:30-13:30', subject: 'Physical Education', teacher: 'Mr. Bello', room: 'Sports Field' },
  
  // Tuesday
  { day: 'Tuesday', time: '08:00-09:00', subject: 'English Language', teacher: 'Mrs. Ibrahim', room: 'Room 102' },
  { day: 'Tuesday', time: '09:00-10:00', subject: 'Mathematics', teacher: 'Mr. Okonkwo', room: 'Room 101' },
  { day: 'Tuesday', time: '10:00-11:00', subject: 'Basic Technology', teacher: 'Mr. Adamu', room: 'Workshop' },
  { day: 'Tuesday', time: '11:30-12:30', subject: 'Cultural & Creative Arts', teacher: 'Mrs. Okeke', room: 'Art Room' },
  { day: 'Tuesday', time: '12:30-13:30', subject: 'Computer Studies', teacher: 'Mr. Chukwu', room: 'Computer Lab' },
];

export const mockTeacherMessages: TeacherMessage[] = [
  {
    id: '1',
    teacherName: 'Mr. Okonkwo',
    subject: 'Mathematics',
    message: 'Please prepare well for the upcoming algebra test. Focus on chapters 4 and 5.',
    date: '2024-02-10',
    read: false,
    priority: 'High',
  },
  {
    id: '2',
    teacherName: 'Mrs. Ibrahim',
    subject: 'English Language',
    message: 'Good work on your last essay. Keep improving your vocabulary.',
    date: '2024-02-09',
    read: true,
    priority: 'Medium',
  },
];

export const mockLibraryRecords: LibraryRecord[] = [
  {
    id: '1',
    bookTitle: 'Things Fall Apart',
    author: 'Chinua Achebe',
    isbn: '978-0385474542',
    borrowDate: '2024-01-15',
    dueDate: '2024-02-14',
    status: 'Borrowed',
  },
  {
    id: '2',
    bookTitle: 'New General Mathematics',
    author: 'M.F. Macrae',
    isbn: '978-0582056152',
    borrowDate: '2024-01-20',
    dueDate: '2024-02-19',
    returnDate: '2024-02-10',
    status: 'Returned',
  },
];

export const mockFeeRecords: FeeRecord[] = [
  {
    id: '1',
    term: 'First Term',
    academicYear: '2023/2024',
    feeType: 'Tuition Fee',
    amount: 150000,
    paid: 150000,
    balance: 0,
    dueDate: '2023-10-31',
    status: 'Paid',
    paymentDate: '2023-09-15',
  },
  {
    id: '2',
    term: 'Second Term',
    academicYear: '2023/2024',
    feeType: 'Tuition Fee',
    amount: 150000,
    paid: 100000,
    balance: 50000,
    dueDate: '2024-02-28',
    status: 'Partial',
  },
];

export const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Inter-House Sports Competition',
    description: 'Annual sports day featuring various athletic events',
    date: '2024-03-15',
    time: '08:00',
    location: 'School Sports Ground',
    type: 'Sports',
    mandatory: true,
  },
  {
    id: '2',
    title: 'Cultural Day Celebration',
    description: 'Celebration of Nigerian cultures with traditional attire',
    date: '2024-03-22',
    time: '10:00',
    location: 'School Assembly Hall',
    type: 'Cultural',
    mandatory: true,
  },
];
