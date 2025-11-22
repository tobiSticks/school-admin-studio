export interface AdmissionsDashboardStats {
  totalApplications: number;
  pendingReview: number;
  admitted: number;
  enrolled: number;
}

export interface Application {
  id: string;
  applicantName: string;
  dateOfBirth: string;
  gender: 'male' | 'female';
  appliedClass: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string;
  applicationDate: string;
  status: 'pending' | 'reviewing' | 'admitted' | 'rejected' | 'enrolled';
  priority: 'high' | 'normal';
}

export interface AdmissionTest {
  id: string;
  applicantName: string;
  testDate: string;
  subjects: string[];
  totalScore: number;
  maxScore: number;
  percentage: number;
  result: 'pass' | 'fail' | 'pending';
}

export interface EnrollmentProcess {
  id: string;
  studentName: string;
  admissionNo: string;
  class: string;
  stage: 'documents' | 'fees' | 'medical' | 'orientation' | 'completed';
  completionDate?: string;
}

export interface AdmissionsPortalContextType {
  stats: AdmissionsDashboardStats;
  applications: Application[];
  admissionTests: AdmissionTest[];
  enrollments: EnrollmentProcess[];
  refreshData: () => void;
}
