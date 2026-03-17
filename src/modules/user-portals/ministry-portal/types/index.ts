export interface SchoolMetric {
  id: string;
  name: string;
  region: string;
  state: string;
  lga: string;
  totalStudents: number;
  totalStaff: number;
  teacherStudentRatio: string;
  passRate: number;
  feeCollectionRate: number;
  accreditationStatus: 'accredited' | 'provisional' | 'expired' | 'pending';
  subscriptionStatus: 'active' | 'trial' | 'expired';
  healthScore: number;
  lastInspection: string;
}

export interface AcademicMetric {
  subject: string;
  avgScore: number;
  passRate: number;
  topSchool: string;
  bottomSchool: string;
  trend: 'up' | 'down' | 'stable';
}

export interface FinanceMetric {
  schoolName: string;
  totalRevenue: number;
  feeCollected: number;
  feeOutstanding: number;
  budgetAllocated: number;
  budgetSpent: number;
  collectionRate: number;
  flag: 'healthy' | 'warning' | 'critical' | null;
}

export interface StaffMetric {
  role: string;
  count: number;
  percentage: number;
}

export interface ComplianceItem {
  schoolName: string;
  accreditation: 'accredited' | 'provisional' | 'expired' | 'pending';
  lastInspection: string;
  nextInspection: string;
  policyCompliance: number;
  flags: string[];
}

export interface ReportItem {
  id: string;
  title: string;
  category: string;
  generatedAt: string;
  status: 'ready' | 'generating' | 'scheduled';
  format: 'pdf' | 'csv' | 'xlsx';
}

export interface MinistryDashboardStats {
  totalSchools: number;
  totalStudents: number;
  totalStaff: number;
  avgPassRate: number;
  avgFeeCollection: number;
  accreditedSchools: number;
  flaggedSchools: number;
  totalRevenue: number;
}

export interface MinistryPortalContextType {
  stats: MinistryDashboardStats;
  schools: SchoolMetric[];
  academics: AcademicMetric[];
  finances: FinanceMetric[];
  staffDistribution: StaffMetric[];
  compliance: ComplianceItem[];
  reports: ReportItem[];
  regionalDistribution: { region: string; count: number; students: number }[];
  refreshData: () => void;
}
