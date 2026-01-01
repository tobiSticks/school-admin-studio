export interface HRDashboardStats {
  totalStaff: number;
  onLeave: number;
  pendingRecruitment: number;
  upcomingReviews: number;
}

export interface StaffMember {
  id: string;
  name: string;
  employeeId: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  hireDate: string;
  status: 'active' | 'on-leave' | 'suspended';
}

export interface LeaveRequest {
  id: string;
  staffName: string;
  employeeId: string;
  leaveType: 'annual' | 'sick' | 'maternity' | 'study' | 'emergency';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedDate: string;
}

export interface Recruitment {
  id: string;
  position: string;
  department: string;
  vacancies: number;
  applications: number;
  shortlisted: number;
  status: 'open' | 'reviewing' | 'interviewing' | 'closed';
  deadline: string;
}

export interface PerformanceReview {
  id: string;
  staffName: string;
  employeeId: string;
  reviewPeriod: string;
  scheduledDate: string;
  rating?: number;
  status: 'scheduled' | 'completed' | 'overdue';
}

export interface HRPortalContextType {
  stats: HRDashboardStats;
  staff: StaffMember[];
  leaveRequests: LeaveRequest[];
  recruitments: Recruitment[];
  performanceReviews: PerformanceReview[];
  refreshData: () => void;
}
