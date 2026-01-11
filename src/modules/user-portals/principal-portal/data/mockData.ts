import { PrincipalDashboardStats, SchoolOverview, StaffPerformance, DepartmentSummary, PendingApproval, SchoolEvent, AcademicRecord, FinanceRecord, ReportItem } from '../types';

export const mockStats: PrincipalDashboardStats = {
  totalStudents: 1248,
  totalStaff: 87,
  activeClasses: 36,
  pendingApprovals: 15,
  totalRevenue: 45000000,
  academicAverage: 72.5
};

export const mockOverview: SchoolOverview = {
  academicPerformance: 78.5,
  attendanceRate: 92.3,
  staffUtilization: 88.7,
  financialHealth: 85.2
};

export const mockStaffPerformance: StaffPerformance[] = [
  {
    id: 'sp1',
    name: 'Funmilayo Adeyemi',
    role: 'HOD Mathematics',
    department: 'Mathematics',
    rating: 4.8,
    classLoad: 6,
    attendance: 98
  },
  {
    id: 'sp2',
    name: 'Yusuf Abdullahi',
    role: 'English Teacher',
    department: 'English',
    rating: 4.6,
    classLoad: 5,
    attendance: 95
  },
  {
    id: 'sp3',
    name: 'Dr. Ibrahim Musa',
    role: 'HOD Sciences',
    department: 'Sciences',
    rating: 4.9,
    classLoad: 4,
    attendance: 99
  },
  {
    id: 'sp4',
    name: 'Amina Bello',
    role: 'Social Studies Teacher',
    department: 'Social Studies',
    rating: 4.3,
    classLoad: 5,
    attendance: 92
  }
];

export const mockDepartments: DepartmentSummary[] = [
  {
    id: 'dept1',
    name: 'Mathematics',
    hod: 'Funmilayo Adeyemi',
    totalStaff: 8,
    totalStudents: 245,
    performance: 82.5,
    budget: 2500000
  },
  {
    id: 'dept2',
    name: 'Sciences',
    hod: 'Dr. Ibrahim Musa',
    totalStaff: 12,
    totalStudents: 312,
    performance: 78.3,
    budget: 4200000
  },
  {
    id: 'dept3',
    name: 'English',
    hod: 'Yusuf Abdullahi',
    totalStaff: 10,
    totalStudents: 298,
    performance: 75.8,
    budget: 3100000
  },
  {
    id: 'dept4',
    name: 'Social Studies',
    hod: 'Amina Bello',
    totalStaff: 6,
    totalStudents: 180,
    performance: 80.2,
    budget: 1800000
  }
];

export const mockPendingApprovals: PendingApproval[] = [
  {
    id: 'app1',
    type: 'leave',
    title: 'Annual Leave Request - Mrs. Chioma Nwosu',
    submittedBy: 'Chioma Nwosu',
    date: '2025-01-20',
    priority: 'high'
  },
  {
    id: 'app2',
    type: 'expense',
    title: 'Laboratory Equipment Purchase',
    submittedBy: 'Science Department',
    date: '2025-01-21',
    priority: 'medium'
  },
  {
    id: 'app3',
    type: 'admission',
    title: 'New Student Admission - Olumide Adebayo',
    submittedBy: 'Admissions Office',
    date: '2025-01-22',
    priority: 'high'
  },
  {
    id: 'app4',
    type: 'curriculum',
    title: 'STEM Program Curriculum Update',
    submittedBy: 'Academic Board',
    date: '2025-01-23',
    priority: 'medium'
  }
];

export const mockEvents: SchoolEvent[] = [
  {
    id: 'evt1',
    title: 'Mid-Term Examinations',
    date: '2025-02-10',
    type: 'academic',
    status: 'upcoming'
  },
  {
    id: 'evt2',
    title: 'Staff Development Workshop',
    date: '2025-01-28',
    type: 'administrative',
    status: 'upcoming'
  },
  {
    id: 'evt3',
    title: 'Inter-House Sports Competition',
    date: '2025-02-20',
    type: 'social',
    status: 'upcoming'
  },
  {
    id: 'evt4',
    title: 'PTA General Meeting',
    date: '2025-02-05',
    type: 'administrative',
    status: 'upcoming'
  }
];

export const mockAcademicRecords: AcademicRecord[] = [
  {
    id: 'ar1',
    term: 'First Term',
    year: '2024/2025',
    averageScore: 72.5,
    passRate: 85.3,
    topDepartment: 'Mathematics',
    improvements: ['Physics pass rate improved by 8%', 'English average up by 5 points']
  },
  {
    id: 'ar2',
    term: 'Second Term',
    year: '2023/2024',
    averageScore: 70.2,
    passRate: 82.1,
    topDepartment: 'Sciences',
    improvements: ['Chemistry practical scores improved', 'More A grades in Mathematics']
  },
  {
    id: 'ar3',
    term: 'Third Term',
    year: '2023/2024',
    averageScore: 74.8,
    passRate: 88.5,
    topDepartment: 'Mathematics',
    improvements: ['Best WAEC results in 5 years', 'All students passed core subjects']
  }
];

export const mockFinanceRecords: FinanceRecord[] = [
  {
    id: 'fin1',
    category: 'Staff Salaries',
    budgeted: 25000000,
    spent: 24500000,
    remaining: 500000,
    status: 'on-track'
  },
  {
    id: 'fin2',
    category: 'Laboratory Equipment',
    budgeted: 5000000,
    spent: 5500000,
    remaining: -500000,
    status: 'over-budget'
  },
  {
    id: 'fin3',
    category: 'Infrastructure',
    budgeted: 10000000,
    spent: 7500000,
    remaining: 2500000,
    status: 'under-budget'
  },
  {
    id: 'fin4',
    category: 'Academic Materials',
    budgeted: 3000000,
    spent: 2800000,
    remaining: 200000,
    status: 'on-track'
  },
  {
    id: 'fin5',
    category: 'Sports & Extra-Curricular',
    budgeted: 2000000,
    spent: 1800000,
    remaining: 200000,
    status: 'on-track'
  }
];

export const mockReports: ReportItem[] = [
  {
    id: 'rpt1',
    title: 'First Term Academic Report 2024/2025',
    type: 'academic',
    generatedDate: '2025-01-15',
    status: 'ready'
  },
  {
    id: 'rpt2',
    title: 'Annual Financial Summary 2024',
    type: 'financial',
    generatedDate: '2025-01-10',
    status: 'ready'
  },
  {
    id: 'rpt3',
    title: 'Staff Performance Review Q4 2024',
    type: 'staff',
    generatedDate: '2025-01-08',
    status: 'ready'
  },
  {
    id: 'rpt4',
    title: 'Student Enrollment Trends',
    type: 'administrative',
    generatedDate: '2025-01-05',
    status: 'ready'
  },
  {
    id: 'rpt5',
    title: 'Monthly Attendance Summary - January 2025',
    type: 'administrative',
    generatedDate: '',
    status: 'generating'
  }
];
