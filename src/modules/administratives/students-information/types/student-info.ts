// Comprehensive Student Information Module Types

export type StudentStatus = 'active' | 'graduated' | 'suspended' | 'transferred' | 'withdrawn';

export interface Guardian {
  id: string;
  fullName: string;
  relationship: 'Father' | 'Mother' | 'Guardian' | 'Sibling' | 'Other';
  phone: string;
  email: string;
  occupation: string;
  address: string;
  isPrimary: boolean;
}

export interface MedicalRecord {
  id: string;
  bloodGroup: string;
  genotype: string;
  allergies: string[];
  conditions: string[];
  medications: string[];
  emergencyContact: string;
  emergencyPhone: string;
  lastCheckupDate: string;
  notes: string;
}

export interface StudentDocument {
  id: string;
  name: string;
  type: 'birth_certificate' | 'transfer_letter' | 'medical_report' | 'academic_transcript' | 'id_card' | 'other';
  uploadedAt: string;
  uploadedBy: string;
  fileSize: string;
  url: string;
}

export interface AcademicRecord {
  id: string;
  session: string;
  term: string;
  className: string;
  subjects: { name: string; score: number; grade: string }[];
  totalScore: number;
  average: number;
  position: number;
  totalStudents: number;
  teacherRemarks: string;
}

export interface PaymentRecord {
  id: string;
  term: string;
  description: string;
  amount: number;
  amountPaid: number;
  balance: number;
  status: 'paid' | 'partial' | 'pending' | 'overdue';
  date: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  staffName: string;
  staffRole: string;
  action: string;
  details: string;
  studentId?: string;
  category: 'profile' | 'academic' | 'medical' | 'document' | 'status' | 'payment' | 'access';
}

export interface StudentProfile {
  id: string;
  studentId: string; // Display ID e.g., "STD/2025/001"
  firstName: string;
  lastName: string;
  middleName: string;
  gender: 'Male' | 'Female';
  dateOfBirth: string;
  placeOfBirth: string;
  nationality: string;
  stateOfOrigin: string;
  lga: string;
  religion: string;
  language: string;
  address: string;
  phone: string;
  email: string;
  photo: string | null;

  // School Info
  className: string;
  department: string;
  admissionDate: string;
  admissionNumber: string;
  status: StudentStatus;
  previousSchool: string;

  // Relations
  guardians: Guardian[];
  medicalRecord: MedicalRecord;
  documents: StudentDocument[];
  academicRecords: AcademicRecord[];
  paymentHistory: PaymentRecord[];

  // Attendance
  attendancePercentage: number;

  // Metadata
  createdAt: string;
  updatedAt: string;
  lastModifiedBy: string;
}

export interface ClassInfo {
  id: string;
  className: string;
  department: string;
  classTeacher: string;
  totalStudents: number;
  maleCount: number;
  femaleCount: number;
  averageAttendance: number;
  averageScore: number;
}

export interface StudentFilters {
  search: string;
  status: StudentStatus | 'all';
  className: string;
  department: string;
  gender: string;
  sortBy: 'name' | 'studentId' | 'className' | 'admissionDate' | 'status';
  sortOrder: 'asc' | 'desc';
}
