import { PrincipalDashboardStats, SchoolOverview, StaffPerformance, DepartmentSummary, PendingApproval, SchoolEvent } from '../types';

export const mockStats: PrincipalDashboardStats = {
  totalStudents: 1248,
  totalStaff: 87,
  activeClasses: 36,
  pendingApprovals: 15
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
  }
];
