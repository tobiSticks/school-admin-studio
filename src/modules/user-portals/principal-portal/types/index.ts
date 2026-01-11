export interface PrincipalDashboardStats {
  totalStudents: number;
  totalStaff: number;
  activeClasses: number;
  pendingApprovals: number;
  totalRevenue: number;
  academicAverage: number;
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

export interface AcademicRecord {
  id: string;
  term: string;
  year: string;
  averageScore: number;
  passRate: number;
  topDepartment: string;
  improvements: string[];
}

export interface FinanceRecord {
  id: string;
  category: string;
  budgeted: number;
  spent: number;
  remaining: number;
  status: 'on-track' | 'over-budget' | 'under-budget';
}

export interface ReportItem {
  id: string;
  title: string;
  type: 'academic' | 'financial' | 'administrative' | 'staff';
  generatedDate: string;
  status: 'ready' | 'pending' | 'generating';
  downloadUrl?: string;
}

export interface PrincipalPortalContextType {
  stats: PrincipalDashboardStats;
  overview: SchoolOverview;
  staffPerformance: StaffPerformance[];
  departments: DepartmentSummary[];
  pendingApprovals: PendingApproval[];
  events: SchoolEvent[];
  academicRecords: AcademicRecord[];
  financeRecords: FinanceRecord[];
  reports: ReportItem[];
  refreshData: () => void;
}
