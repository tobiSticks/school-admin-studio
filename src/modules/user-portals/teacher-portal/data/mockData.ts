import { TeacherDashboardStats, ClassInfo, StudentInfo, Assignment, LessonPlan, AttendanceRecord, Message } from '../types';

export const mockStats: TeacherDashboardStats = {
  totalClasses: 6,
  totalStudents: 187,
  pendingAssignments: 12,
  upcomingLessons: 5
};

export const mockClasses: ClassInfo[] = [
  {
    id: 'cls1',
    name: 'JSS 1A Mathematics',
    level: 'JSS 1',
    arm: 'A',
    subject: 'Mathematics',
    totalStudents: 35,
    averageScore: 68.5,
    nextLesson: '2025-01-25 09:00'
  },
  {
    id: 'cls2',
    name: 'JSS 2B Mathematics',
    level: 'JSS 2',
    arm: 'B',
    subject: 'Mathematics',
    totalStudents: 32,
    averageScore: 71.2,
    nextLesson: '2025-01-25 11:00'
  },
  {
    id: 'cls3',
    name: 'JSS 3A Mathematics',
    level: 'JSS 3',
    arm: 'A',
    subject: 'Mathematics',
    totalStudents: 30,
    averageScore: 65.8,
    nextLesson: '2025-01-26 10:00'
  },
  {
    id: 'cls4',
    name: 'SS 1A Further Mathematics',
    level: 'SS 1',
    arm: 'A',
    subject: 'Further Mathematics',
    totalStudents: 28,
    averageScore: 73.4,
    nextLesson: '2025-01-26 13:00'
  },
  {
    id: 'cls5',
    name: 'SS 2A Mathematics',
    level: 'SS 2',
    arm: 'A',
    subject: 'Mathematics',
    totalStudents: 33,
    averageScore: 69.1,
    nextLesson: '2025-01-27 09:00'
  },
  {
    id: 'cls6',
    name: 'SS 3B Mathematics',
    level: 'SS 3',
    arm: 'B',
    subject: 'Mathematics',
    totalStudents: 29,
    averageScore: 75.6,
    nextLesson: '2025-01-27 11:00'
  }
];

export const mockStudents: StudentInfo[] = [
  {
    id: 'std1',
    name: 'Adebayo Oluwaseun',
    admissionNo: 'JSS1/2024/001',
    class: 'JSS 1A',
    averageScore: 75.5,
    attendance: 95,
    behavior: 'excellent'
  },
  {
    id: 'std2',
    name: 'Chidinma Okafor',
    admissionNo: 'JSS1/2024/002',
    class: 'JSS 1A',
    averageScore: 68.2,
    attendance: 88,
    behavior: 'good'
  },
  {
    id: 'std3',
    name: 'Ibrahim Mohammed',
    admissionNo: 'JSS1/2024/003',
    class: 'JSS 1A',
    averageScore: 82.1,
    attendance: 98,
    behavior: 'excellent'
  },
  {
    id: 'std4',
    name: 'Blessing Eze',
    admissionNo: 'JSS1/2024/004',
    class: 'JSS 1A',
    averageScore: 71.8,
    attendance: 92,
    behavior: 'good'
  },
  {
    id: 'std5',
    name: 'Tunde Adeyemi',
    admissionNo: 'JSS1/2024/005',
    class: 'JSS 1A',
    averageScore: 55.4,
    attendance: 75,
    behavior: 'fair'
  }
];

export const mockAssignments: Assignment[] = [
  {
    id: 'asn1',
    title: 'Algebra Quiz - Equations',
    class: 'JSS 1A',
    subject: 'Mathematics',
    dueDate: '2025-01-28',
    totalSubmissions: 28,
    totalStudents: 35,
    status: 'pending'
  },
  {
    id: 'asn2',
    title: 'Trigonometry Assignment',
    class: 'JSS 2B',
    subject: 'Mathematics',
    dueDate: '2025-01-26',
    totalSubmissions: 32,
    totalStudents: 32,
    status: 'graded'
  },
  {
    id: 'asn3',
    title: 'Mensuration Practice',
    class: 'JSS 3A',
    subject: 'Mathematics',
    dueDate: '2025-01-22',
    totalSubmissions: 25,
    totalStudents: 30,
    status: 'overdue'
  },
  {
    id: 'asn4',
    title: 'Calculus Problem Set',
    class: 'SS 1A',
    subject: 'Further Mathematics',
    dueDate: '2025-01-30',
    totalSubmissions: 15,
    totalStudents: 28,
    status: 'pending'
  }
];

export const mockLessonPlans: LessonPlan[] = [
  {
    id: 'lsn1',
    title: 'Introduction to Quadratic Equations',
    class: 'JSS 1A',
    subject: 'Mathematics',
    date: '2025-01-25',
    time: '09:00',
    duration: '40 mins',
    topic: 'Quadratic Equations',
    objectives: [
      'Understand what quadratic equations are',
      'Learn standard form of quadratic equations',
      'Solve simple quadratic equations'
    ],
    status: 'upcoming'
  },
  {
    id: 'lsn2',
    title: 'Pythagoras Theorem Application',
    class: 'JSS 2B',
    subject: 'Mathematics',
    date: '2025-01-25',
    time: '11:00',
    duration: '40 mins',
    topic: 'Pythagoras Theorem',
    objectives: [
      'Apply Pythagoras theorem to real-world problems',
      'Calculate unknown sides in right triangles'
    ],
    status: 'upcoming'
  },
  {
    id: 'lsn3',
    title: 'Circle Theorems',
    class: 'JSS 3A',
    subject: 'Mathematics',
    date: '2025-01-26',
    time: '10:00',
    duration: '40 mins',
    topic: 'Circle Geometry',
    objectives: [
      'Understand circle theorems',
      'Apply theorems to solve problems'
    ],
    status: 'upcoming'
  }
];

export const mockAttendance: AttendanceRecord[] = [
  {
    id: 'att1',
    class: 'JSS 1A',
    subject: 'Mathematics',
    date: '2025-01-24',
    present: 33,
    absent: 1,
    late: 1,
    totalStudents: 35
  },
  {
    id: 'att2',
    class: 'JSS 2B',
    subject: 'Mathematics',
    date: '2025-01-24',
    present: 30,
    absent: 2,
    late: 0,
    totalStudents: 32
  },
  {
    id: 'att3',
    class: 'JSS 3A',
    subject: 'Mathematics',
    date: '2025-01-23',
    present: 28,
    absent: 1,
    late: 1,
    totalStudents: 30
  },
  {
    id: 'att4',
    class: 'SS 1A',
    subject: 'Further Mathematics',
    date: '2025-01-23',
    present: 27,
    absent: 1,
    late: 0,
    totalStudents: 28
  }
];

export const mockMessages: Message[] = [
  {
    id: 'msg1',
    from: 'Mrs. Adebayo',
    fromType: 'parent',
    subject: 'Regarding Oluwaseun\'s Performance',
    preview: 'Good afternoon. I would like to discuss my son\'s recent test results...',
    date: '2025-01-24',
    isRead: false
  },
  {
    id: 'msg2',
    from: 'Ibrahim Mohammed',
    fromType: 'student',
    subject: 'Request for Assignment Extension',
    preview: 'Dear Sir, I kindly request an extension for the algebra assignment...',
    date: '2025-01-24',
    isRead: false
  },
  {
    id: 'msg3',
    from: 'Principal',
    fromType: 'admin',
    subject: 'Staff Meeting - Monday',
    preview: 'Reminder: Staff meeting scheduled for Monday 9:00 AM...',
    date: '2025-01-23',
    isRead: true
  },
  {
    id: 'msg4',
    from: 'Mrs. Okafor',
    fromType: 'parent',
    subject: 'Thank You',
    preview: 'Thank you for your dedication to Chidinma\'s education...',
    date: '2025-01-22',
    isRead: true
  }
];
