import { HRDashboardStats, StaffMember, LeaveRequest, Recruitment, PerformanceReview } from '../types';

export const mockStats: HRDashboardStats = {
  totalStaff: 87,
  onLeave: 5,
  pendingRecruitment: 3,
  upcomingReviews: 12
};

export const mockStaff: StaffMember[] = [
  {
    id: 'staff1',
    name: 'Funmilayo Adeyemi',
    employeeId: 'EMP004',
    role: 'Teacher/HOD',
    department: 'Mathematics',
    email: 'funmilayo.adeyemi@school.edu.ng',
    phone: '08012345678',
    hireDate: '2018-09-01',
    status: 'active'
  },
  {
    id: 'staff2',
    name: 'Yusuf Abdullahi',
    employeeId: 'EMP007',
    role: 'Teacher',
    department: 'English',
    email: 'yusuf.abdullahi@school.edu.ng',
    phone: '08098765432',
    hireDate: '2019-01-15',
    status: 'active'
  }
];

export const mockLeaveRequests: LeaveRequest[] = [
  {
    id: 'leave1',
    staffName: 'Chioma Nwosu',
    employeeId: 'EMP002',
    leaveType: 'annual',
    startDate: '2025-02-10',
    endDate: '2025-02-21',
    days: 10,
    reason: 'Family vacation',
    status: 'pending',
    submittedDate: '2025-01-20'
  },
  {
    id: 'leave2',
    staffName: 'Ibrahim Musa',
    employeeId: 'EMP003',
    leaveType: 'sick',
    startDate: '2025-01-22',
    endDate: '2025-01-24',
    days: 3,
    reason: 'Medical treatment',
    status: 'approved',
    submittedDate: '2025-01-21'
  }
];

export const mockRecruitments: Recruitment[] = [
  {
    id: 'rec1',
    position: 'Physics Teacher',
    department: 'Sciences',
    vacancies: 1,
    applications: 28,
    shortlisted: 8,
    status: 'interviewing',
    deadline: '2025-01-30'
  },
  {
    id: 'rec2',
    position: 'ICT Officer',
    department: 'IT',
    vacancies: 1,
    applications: 15,
    shortlisted: 5,
    status: 'reviewing',
    deadline: '2025-02-05'
  }
];

export const mockPerformanceReviews: PerformanceReview[] = [
  {
    id: 'rev1',
    staffName: 'Funmilayo Adeyemi',
    employeeId: 'EMP004',
    reviewPeriod: 'Q4 2024',
    scheduledDate: '2025-01-30',
    status: 'scheduled'
  },
  {
    id: 'rev2',
    staffName: 'Emeka Okafor',
    employeeId: 'EMP005',
    reviewPeriod: 'Q4 2024',
    scheduledDate: '2025-01-28',
    rating: 4.5,
    status: 'completed'
  }
];
