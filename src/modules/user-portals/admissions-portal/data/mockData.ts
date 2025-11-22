import { AdmissionsDashboardStats, Application, AdmissionTest, EnrollmentProcess } from '../types';

export const mockStats: AdmissionsDashboardStats = {
  totalApplications: 248,
  pendingReview: 52,
  admitted: 128,
  enrolled: 98
};

export const mockApplications: Application[] = [
  {
    id: 'app1',
    applicantName: 'Oluwaseun Adebayo',
    dateOfBirth: '2012-03-15',
    gender: 'male',
    appliedClass: 'JSS 1',
    guardianName: 'Mr. Adebayo Johnson',
    guardianPhone: '08012345678',
    guardianEmail: 'adebayo.j@email.com',
    applicationDate: '2025-01-10',
    status: 'pending',
    priority: 'normal'
  },
  {
    id: 'app2',
    applicantName: 'Chidinma Okafor',
    dateOfBirth: '2012-07-22',
    gender: 'female',
    appliedClass: 'JSS 1',
    guardianName: 'Mrs. Okafor Grace',
    guardianPhone: '08098765432',
    guardianEmail: 'grace.okafor@email.com',
    applicationDate: '2025-01-12',
    status: 'reviewing',
    priority: 'high'
  }
];

export const mockAdmissionTests: AdmissionTest[] = [
  {
    id: 'test1',
    applicantName: 'Oluwaseun Adebayo',
    testDate: '2025-01-18',
    subjects: ['Mathematics', 'English', 'General Knowledge'],
    totalScore: 185,
    maxScore: 200,
    percentage: 92.5,
    result: 'pass'
  },
  {
    id: 'test2',
    applicantName: 'Ibrahim Mohammed',
    testDate: '2025-01-18',
    subjects: ['Mathematics', 'English', 'General Knowledge'],
    totalScore: 168,
    maxScore: 200,
    percentage: 84.0,
    result: 'pass'
  }
];

export const mockEnrollments: EnrollmentProcess[] = [
  {
    id: 'enr1',
    studentName: 'Blessing Eze',
    admissionNo: 'JSS1/2025/001',
    class: 'JSS 1A',
    stage: 'orientation',
    completionDate: undefined
  },
  {
    id: 'enr2',
    studentName: 'Tunde Adeyemi',
    admissionNo: 'JSS1/2025/002',
    class: 'JSS 1B',
    stage: 'completed',
    completionDate: '2025-01-20'
  }
];
