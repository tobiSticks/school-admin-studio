import type {
  MinistryDashboardStats,
  SchoolMetric,
  AcademicMetric,
  FinanceMetric,
  StaffMetric,
  ComplianceItem,
  ReportItem,
} from '../types';

export const mockStats: MinistryDashboardStats = {
  totalSchools: 247,
  totalStudents: 89420,
  totalStaff: 6830,
  avgPassRate: 78.4,
  avgFeeCollection: 82.1,
  accreditedSchools: 198,
  flaggedSchools: 12,
  totalRevenue: 4250000000,
};

export const mockRegionalDistribution = [
  { region: 'South West', count: 68, students: 24500 },
  { region: 'South East', count: 42, students: 15200 },
  { region: 'South South', count: 35, students: 12800 },
  { region: 'North Central', count: 38, students: 13600 },
  { region: 'North West', count: 32, students: 11800 },
  { region: 'North East', count: 32, students: 11520 },
];

export const mockSchools: SchoolMetric[] = [
  { id: '1', name: 'Royal Academy Lagos', region: 'South West', state: 'Lagos', lga: 'Ikeja', totalStudents: 1240, totalStaff: 86, teacherStudentRatio: '1:14', passRate: 92.3, feeCollectionRate: 95.2, accreditationStatus: 'accredited', subscriptionStatus: 'active', healthScore: 94, lastInspection: '2025-11-15' },
  { id: '2', name: 'Greenfield International', region: 'South West', state: 'Ogun', lga: 'Abeokuta South', totalStudents: 890, totalStaff: 62, teacherStudentRatio: '1:15', passRate: 88.1, feeCollectionRate: 89.7, accreditationStatus: 'accredited', subscriptionStatus: 'active', healthScore: 88, lastInspection: '2025-10-22' },
  { id: '3', name: 'Unity College Enugu', region: 'South East', state: 'Enugu', lga: 'Enugu North', totalStudents: 720, totalStaff: 48, teacherStudentRatio: '1:15', passRate: 85.6, feeCollectionRate: 78.3, accreditationStatus: 'accredited', subscriptionStatus: 'active', healthScore: 82, lastInspection: '2025-09-10' },
  { id: '4', name: 'Sunrise Academy Abuja', region: 'North Central', state: 'FCT', lga: 'Municipal', totalStudents: 1580, totalStaff: 110, teacherStudentRatio: '1:14', passRate: 91.2, feeCollectionRate: 93.8, accreditationStatus: 'accredited', subscriptionStatus: 'active', healthScore: 92, lastInspection: '2025-12-01' },
  { id: '5', name: 'Heritage School PH', region: 'South South', state: 'Rivers', lga: 'Port Harcourt', totalStudents: 650, totalStaff: 45, teacherStudentRatio: '1:14', passRate: 79.4, feeCollectionRate: 72.1, accreditationStatus: 'provisional', subscriptionStatus: 'active', healthScore: 71, lastInspection: '2025-08-05' },
  { id: '6', name: 'Star Academy Kano', region: 'North West', state: 'Kano', lga: 'Nassarawa', totalStudents: 480, totalStaff: 34, teacherStudentRatio: '1:14', passRate: 68.2, feeCollectionRate: 65.4, accreditationStatus: 'provisional', subscriptionStatus: 'trial', healthScore: 58, lastInspection: '2025-06-20' },
  { id: '7', name: 'Diamond School Benin', region: 'South South', state: 'Edo', lga: 'Oredo', totalStudents: 560, totalStaff: 39, teacherStudentRatio: '1:14', passRate: 74.8, feeCollectionRate: 70.6, accreditationStatus: 'accredited', subscriptionStatus: 'active', healthScore: 73, lastInspection: '2025-07-18' },
  { id: '8', name: 'Excel Academy Ibadan', region: 'South West', state: 'Oyo', lga: 'Ibadan North', totalStudents: 920, totalStaff: 64, teacherStudentRatio: '1:14', passRate: 86.9, feeCollectionRate: 88.2, accreditationStatus: 'accredited', subscriptionStatus: 'active', healthScore: 86, lastInspection: '2025-10-10' },
  { id: '9', name: 'Pioneer College Jos', region: 'North Central', state: 'Plateau', lga: 'Jos North', totalStudents: 380, totalStaff: 28, teacherStudentRatio: '1:14', passRate: 71.5, feeCollectionRate: 62.3, accreditationStatus: 'expired', subscriptionStatus: 'expired', healthScore: 45, lastInspection: '2024-12-15' },
  { id: '10', name: 'Crown Academy Calabar', region: 'South South', state: 'Cross River', lga: 'Calabar Municipal', totalStudents: 430, totalStaff: 31, teacherStudentRatio: '1:14', passRate: 76.3, feeCollectionRate: 74.8, accreditationStatus: 'accredited', subscriptionStatus: 'active', healthScore: 75, lastInspection: '2025-09-28' },
];

export const mockAcademics: AcademicMetric[] = [
  { subject: 'Mathematics', avgScore: 64.2, passRate: 72.1, topSchool: 'Royal Academy Lagos', bottomSchool: 'Star Academy Kano', trend: 'up' },
  { subject: 'English Language', avgScore: 71.8, passRate: 81.3, topSchool: 'Sunrise Academy Abuja', bottomSchool: 'Pioneer College Jos', trend: 'stable' },
  { subject: 'Sciences', avgScore: 62.5, passRate: 69.8, topSchool: 'Greenfield International', bottomSchool: 'Star Academy Kano', trend: 'up' },
  { subject: 'Social Studies', avgScore: 74.1, passRate: 84.6, topSchool: 'Excel Academy Ibadan', bottomSchool: 'Pioneer College Jos', trend: 'stable' },
  { subject: 'Computer Science', avgScore: 68.9, passRate: 76.4, topSchool: 'Royal Academy Lagos', bottomSchool: 'Heritage School PH', trend: 'up' },
  { subject: 'Arts & Humanities', avgScore: 72.3, passRate: 82.7, topSchool: 'Sunrise Academy Abuja', bottomSchool: 'Diamond School Benin', trend: 'down' },
];

export const mockFinances: FinanceMetric[] = [
  { schoolName: 'Royal Academy Lagos', totalRevenue: 620000000, feeCollected: 590400000, feeOutstanding: 29600000, budgetAllocated: 480000000, budgetSpent: 412000000, collectionRate: 95.2, flag: null },
  { schoolName: 'Sunrise Academy Abuja', totalRevenue: 780000000, feeCollected: 731640000, feeOutstanding: 48360000, budgetAllocated: 600000000, budgetSpent: 534000000, collectionRate: 93.8, flag: null },
  { schoolName: 'Greenfield International', totalRevenue: 445000000, feeCollected: 399165000, feeOutstanding: 45835000, budgetAllocated: 340000000, budgetSpent: 310000000, collectionRate: 89.7, flag: null },
  { schoolName: 'Excel Academy Ibadan', totalRevenue: 380000000, feeCollected: 335160000, feeOutstanding: 44840000, budgetAllocated: 290000000, budgetSpent: 272000000, collectionRate: 88.2, flag: null },
  { schoolName: 'Unity College Enugu', totalRevenue: 310000000, feeCollected: 242730000, feeOutstanding: 67270000, budgetAllocated: 240000000, budgetSpent: 228000000, collectionRate: 78.3, flag: 'warning' },
  { schoolName: 'Heritage School PH', totalRevenue: 280000000, feeCollected: 201880000, feeOutstanding: 78120000, budgetAllocated: 220000000, budgetSpent: 231000000, collectionRate: 72.1, flag: 'warning' },
  { schoolName: 'Star Academy Kano', totalRevenue: 180000000, feeCollected: 117720000, feeOutstanding: 62280000, budgetAllocated: 150000000, budgetSpent: 162000000, collectionRate: 65.4, flag: 'critical' },
  { schoolName: 'Pioneer College Jos', totalRevenue: 140000000, feeCollected: 87220000, feeOutstanding: 52780000, budgetAllocated: 120000000, budgetSpent: 138000000, collectionRate: 62.3, flag: 'critical' },
];

export const mockStaffDistribution: StaffMetric[] = [
  { role: 'Teachers', count: 3820, percentage: 55.9 },
  { role: 'Administrative Staff', count: 1240, percentage: 18.2 },
  { role: 'Support Staff', count: 890, percentage: 13.0 },
  { role: 'Principals/VPs', count: 494, percentage: 7.2 },
  { role: 'Librarians', count: 198, percentage: 2.9 },
  { role: 'ICT Staff', count: 188, percentage: 2.8 },
];

export const mockCompliance: ComplianceItem[] = [
  { schoolName: 'Royal Academy Lagos', accreditation: 'accredited', lastInspection: '2025-11-15', nextInspection: '2026-05-15', policyCompliance: 96, flags: [] },
  { schoolName: 'Sunrise Academy Abuja', accreditation: 'accredited', lastInspection: '2025-12-01', nextInspection: '2026-06-01', policyCompliance: 94, flags: [] },
  { schoolName: 'Greenfield International', accreditation: 'accredited', lastInspection: '2025-10-22', nextInspection: '2026-04-22', policyCompliance: 91, flags: [] },
  { schoolName: 'Heritage School PH', accreditation: 'provisional', lastInspection: '2025-08-05', nextInspection: '2026-02-05', policyCompliance: 68, flags: ['Overdue inspection', 'Low fee collection'] },
  { schoolName: 'Star Academy Kano', accreditation: 'provisional', lastInspection: '2025-06-20', nextInspection: '2025-12-20', policyCompliance: 55, flags: ['Budget overrun', 'Low pass rate', 'Overdue inspection'] },
  { schoolName: 'Pioneer College Jos', accreditation: 'expired', lastInspection: '2024-12-15', nextInspection: '2025-06-15', policyCompliance: 42, flags: ['Expired accreditation', 'Budget overrun', 'Low enrollment', 'Overdue inspection'] },
];

export const mockReports: ReportItem[] = [
  { id: '1', title: 'Q4 2025 Enrollment Trends Report', category: 'Enrollment', generatedAt: '2026-01-15', status: 'ready', format: 'pdf' },
  { id: '2', title: 'Annual Academic Performance Benchmark', category: 'Academic', generatedAt: '2026-02-01', status: 'ready', format: 'pdf' },
  { id: '3', title: 'Regional Comparison Analysis', category: 'Analytics', generatedAt: '2026-02-28', status: 'ready', format: 'xlsx' },
  { id: '4', title: 'Financial Health Summary - All Schools', category: 'Finance', generatedAt: '2026-03-01', status: 'ready', format: 'pdf' },
  { id: '5', title: 'Staff Qualification Distribution', category: 'Staff', generatedAt: '2026-03-10', status: 'ready', format: 'csv' },
  { id: '6', title: 'Compliance & Accreditation Status', category: 'Compliance', generatedAt: '2026-03-15', status: 'generating', format: 'pdf' },
  { id: '7', title: 'Monthly Revenue Breakdown - March 2026', category: 'Finance', generatedAt: '2026-04-01', status: 'scheduled', format: 'xlsx' },
];
