export interface PrincipalDashboardStats {
  totalStudents: number;
  totalStaff: number;
  activeClasses: number;
  pendingApprovals: number;
}

export interface SchoolOverview {
  academicPerformance: number;
  attendanceRate: number;
  staffUtilization: number;
  financialHealth: number;
}

export interface StaffPerformance {
  id: string;
  name: string;
  role: string;
  department: string;
  rating: number;
  classLoad: number;
  attendance: number;
}

export interface DepartmentSummary {
  id: string;
  name: string;
  hod: string;
  totalStaff: number;
  totalStudents: number;
  performance: number;
  budget: number;
}

export interface PendingApproval {
  id: string;
  type: 'leave' | 'expense' | 'admission' | 'curriculum';
  title: string;
  submittedBy: string;
  date: string;
  priority: 'high' | 'medium' | 'low';
}

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  type: 'academic' | 'administrative' | 'social';
  status: 'upcoming' | 'ongoing' | 'completed';
}

export interface PrincipalPortalContextType {
  stats: PrincipalDashboardStats;
  overview: SchoolOverview;
  staffPerformance: StaffPerformance[];
  departments: DepartmentSummary[];
  pendingApprovals: PendingApproval[];
  events: SchoolEvent[];
  refreshData: () => void;
}
