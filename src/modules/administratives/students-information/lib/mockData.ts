import type {
  StudentProfile,
  ClassInfo,
  AuditLogEntry,
  Guardian,
  MedicalRecord,
  AcademicRecord,
  PaymentRecord,
  StudentDocument,
} from '../types/student-info';

// Helper
const guardian = (overrides: Partial<Guardian> & { id: string; fullName: string }): Guardian => ({
  relationship: 'Father',
  phone: '',
  email: '',
  occupation: '',
  address: '',
  isPrimary: false,
  ...overrides,
});

const medicalDefaults: MedicalRecord = {
  id: '',
  bloodGroup: 'O+',
  genotype: 'AA',
  allergies: [],
  conditions: [],
  medications: [],
  emergencyContact: '',
  emergencyPhone: '',
  lastCheckupDate: '2025-09-01',
  notes: '',
};

const makeAcademicRecords = (className: string): AcademicRecord[] => [
  {
    id: 'ar1',
    session: '2024/2025',
    term: 'First Term',
    className,
    subjects: [
      { name: 'Mathematics', score: 85, grade: 'A' },
      { name: 'English Language', score: 78, grade: 'B' },
      { name: 'Physics', score: 90, grade: 'A' },
      { name: 'Chemistry', score: 72, grade: 'B' },
      { name: 'Biology', score: 88, grade: 'A' },
      { name: 'Civic Education', score: 65, grade: 'C' },
    ],
    totalScore: 478,
    average: 79.7,
    position: 3,
    totalStudents: 30,
    teacherRemarks: 'An excellent student with great potential.',
  },
  {
    id: 'ar2',
    session: '2024/2025',
    term: 'Second Term',
    className,
    subjects: [
      { name: 'Mathematics', score: 90, grade: 'A' },
      { name: 'English Language', score: 82, grade: 'A' },
      { name: 'Physics', score: 88, grade: 'A' },
      { name: 'Chemistry', score: 75, grade: 'B' },
      { name: 'Biology', score: 91, grade: 'A' },
      { name: 'Civic Education', score: 70, grade: 'B' },
    ],
    totalScore: 496,
    average: 82.7,
    position: 2,
    totalStudents: 30,
    teacherRemarks: 'Significant improvement observed. Keep it up!',
  },
];

const makePayments = (): PaymentRecord[] => [
  { id: 'p1', term: 'First Term 2025', description: 'School Fees', amount: 75000, amountPaid: 75000, balance: 0, status: 'paid', date: '2025-01-10' },
  { id: 'p2', term: 'Second Term 2025', description: 'School Fees', amount: 75000, amountPaid: 75000, balance: 0, status: 'paid', date: '2025-05-05' },
  { id: 'p3', term: 'Third Term 2025', description: 'School Fees', amount: 75000, amountPaid: 40000, balance: 35000, status: 'partial', date: '2025-09-01' },
];

const defaultDocs: StudentDocument[] = [
  { id: 'd1', name: 'Birth Certificate.pdf', type: 'birth_certificate', uploadedAt: '2024-09-15', uploadedBy: 'Admin', fileSize: '1.2 MB', url: '#' },
  { id: 'd2', name: 'Previous School Transcript.pdf', type: 'academic_transcript', uploadedAt: '2024-09-15', uploadedBy: 'Admin', fileSize: '850 KB', url: '#' },
];

export const mockStudents: StudentProfile[] = [
  {
    id: '1',
    studentId: 'STD/2025/001',
    firstName: 'John',
    lastName: 'Doe',
    middleName: 'Chukwuemeka',
    gender: 'Male',
    dateOfBirth: '2008-04-20',
    placeOfBirth: 'Lagos',
    nationality: 'Nigerian',
    stateOfOrigin: 'Anambra',
    lga: 'Onitsha North',
    religion: 'Christianity',
    language: 'English, Igbo',
    address: '15 Victoria Island, Lagos',
    phone: '08012345678',
    email: 'john.doe@school.edu',
    photo: null,
    className: 'SS2A',
    department: 'Science',
    admissionDate: '2022-09-01',
    admissionNumber: 'ADM/2022/045',
    status: 'active',
    previousSchool: 'Green Valley Academy',
    guardians: [
      guardian({ id: 'g1', fullName: 'Mr. James Doe', relationship: 'Father', phone: '08034567890', email: 'james.doe@email.com', occupation: 'Engineer', address: '15 Victoria Island, Lagos', isPrimary: true }),
      guardian({ id: 'g2', fullName: 'Mrs. Mary Doe', relationship: 'Mother', phone: '08098765432', email: 'mary.doe@email.com', occupation: 'Teacher', address: '15 Victoria Island, Lagos' }),
    ],
    medicalRecord: { ...medicalDefaults, id: 'm1', bloodGroup: 'O+', genotype: 'AS', allergies: ['Dust'], emergencyContact: 'Mr. James Doe', emergencyPhone: '08034567890', notes: 'Carries inhaler for mild asthma' },
    documents: defaultDocs,
    academicRecords: makeAcademicRecords('SS2A'),
    paymentHistory: makePayments(),
    attendancePercentage: 95,
    createdAt: '2022-09-01',
    updatedAt: '2025-10-15',
    lastModifiedBy: 'Admin',
  },
  {
    id: '2',
    studentId: 'STD/2025/002',
    firstName: 'Aisha',
    lastName: 'Bello',
    middleName: 'Fatima',
    gender: 'Female',
    dateOfBirth: '2007-08-15',
    placeOfBirth: 'Abuja',
    nationality: 'Nigerian',
    stateOfOrigin: 'Kano',
    lga: 'Kano Municipal',
    religion: 'Islam',
    language: 'English, Hausa',
    address: '23 Maitama, Abuja',
    phone: '08023456789',
    email: 'aisha.bello@school.edu',
    photo: null,
    className: 'SS2A',
    department: 'Science',
    admissionDate: '2022-09-01',
    admissionNumber: 'ADM/2022/046',
    status: 'active',
    previousSchool: 'Royal Academy Abuja',
    guardians: [
      guardian({ id: 'g3', fullName: 'Alhaji Musa Bello', relationship: 'Father', phone: '08056789012', email: 'musa.bello@email.com', occupation: 'Businessman', address: '23 Maitama, Abuja', isPrimary: true }),
    ],
    medicalRecord: { ...medicalDefaults, id: 'm2', bloodGroup: 'A+', genotype: 'AA', emergencyContact: 'Alhaji Musa Bello', emergencyPhone: '08056789012' },
    documents: defaultDocs,
    academicRecords: makeAcademicRecords('SS2A'),
    paymentHistory: [
      { id: 'p4', term: 'First Term 2025', description: 'School Fees', amount: 75000, amountPaid: 75000, balance: 0, status: 'paid', date: '2025-01-08' },
      { id: 'p5', term: 'Second Term 2025', description: 'School Fees', amount: 75000, amountPaid: 75000, balance: 0, status: 'paid', date: '2025-05-02' },
      { id: 'p6', term: 'Third Term 2025', description: 'School Fees', amount: 75000, amountPaid: 75000, balance: 0, status: 'paid', date: '2025-08-28' },
    ],
    attendancePercentage: 98,
    createdAt: '2022-09-01',
    updatedAt: '2025-10-12',
    lastModifiedBy: 'Admin',
  },
  {
    id: '3',
    studentId: 'STD/2025/003',
    firstName: 'Michael',
    lastName: 'Okonkwo',
    middleName: 'Chidi',
    gender: 'Male',
    dateOfBirth: '2008-11-03',
    placeOfBirth: 'Enugu',
    nationality: 'Nigerian',
    stateOfOrigin: 'Enugu',
    lga: 'Enugu South',
    religion: 'Christianity',
    language: 'English, Igbo',
    address: '8 Independence Layout, Enugu',
    phone: '08067890123',
    email: 'michael.okonkwo@school.edu',
    photo: null,
    className: 'SS1B',
    department: 'Arts',
    admissionDate: '2023-09-01',
    admissionNumber: 'ADM/2023/012',
    status: 'active',
    previousSchool: 'Divine Grace College',
    guardians: [
      guardian({ id: 'g4', fullName: 'Chief Patrick Okonkwo', relationship: 'Father', phone: '08078901234', email: 'patrick.okonkwo@email.com', occupation: 'Lawyer', address: '8 Independence Layout, Enugu', isPrimary: true }),
      guardian({ id: 'g5', fullName: 'Mrs. Grace Okonkwo', relationship: 'Mother', phone: '08089012345', email: 'grace.okonkwo@email.com', occupation: 'Pharmacist', address: '8 Independence Layout, Enugu' }),
    ],
    medicalRecord: { ...medicalDefaults, id: 'm3', bloodGroup: 'B+', genotype: 'AA', conditions: ['Mild Myopia'], medications: ['Prescribed glasses'], emergencyContact: 'Chief Patrick Okonkwo', emergencyPhone: '08078901234', notes: 'Wears prescription glasses.' },
    documents: [...defaultDocs, { id: 'd3', name: 'Medical Report.pdf', type: 'medical_report' as const, uploadedAt: '2023-09-10', uploadedBy: 'School Nurse', fileSize: '500 KB', url: '#' }],
    academicRecords: makeAcademicRecords('SS1B'),
    paymentHistory: makePayments(),
    attendancePercentage: 88,
    createdAt: '2023-09-01',
    updatedAt: '2025-10-10',
    lastModifiedBy: 'Mrs. Wilson',
  },
  {
    id: '4',
    studentId: 'STD/2025/004',
    firstName: 'Blessing',
    lastName: 'Adeyemi',
    middleName: 'Oluwaseun',
    gender: 'Female',
    dateOfBirth: '2009-02-14',
    placeOfBirth: 'Ibadan',
    nationality: 'Nigerian',
    stateOfOrigin: 'Oyo',
    lga: 'Ibadan North',
    religion: 'Christianity',
    language: 'English, Yoruba',
    address: '45 Ring Road, Ibadan',
    phone: '08045678901',
    email: 'blessing.adeyemi@school.edu',
    photo: null,
    className: 'JS3A',
    department: 'General',
    admissionDate: '2023-01-10',
    admissionNumber: 'ADM/2023/003',
    status: 'suspended',
    previousSchool: 'City International School',
    guardians: [
      guardian({ id: 'g6', fullName: 'Mr. Tunde Adeyemi', relationship: 'Father', phone: '08056789012', email: 'tunde.adeyemi@email.com', occupation: 'Banker', address: '45 Ring Road, Ibadan', isPrimary: true }),
    ],
    medicalRecord: { ...medicalDefaults, id: 'm4', emergencyContact: 'Mr. Tunde Adeyemi', emergencyPhone: '08056789012' },
    documents: defaultDocs,
    academicRecords: makeAcademicRecords('JS3A'),
    paymentHistory: [
      { id: 'p7', term: 'First Term 2025', description: 'School Fees', amount: 60000, amountPaid: 60000, balance: 0, status: 'paid', date: '2025-01-15' },
      { id: 'p8', term: 'Second Term 2025', description: 'School Fees', amount: 60000, amountPaid: 30000, balance: 30000, status: 'partial', date: '2025-05-10' },
      { id: 'p9', term: 'Third Term 2025', description: 'School Fees', amount: 60000, amountPaid: 0, balance: 60000, status: 'pending', date: '' },
    ],
    attendancePercentage: 72,
    createdAt: '2023-01-10',
    updatedAt: '2025-09-20',
    lastModifiedBy: 'Principal',
  },
  {
    id: '5',
    studentId: 'STD/2025/005',
    firstName: 'Emmanuel',
    lastName: 'Nwosu',
    middleName: 'Uchenna',
    gender: 'Male',
    dateOfBirth: '2006-06-22',
    placeOfBirth: 'Port Harcourt',
    nationality: 'Nigerian',
    stateOfOrigin: 'Rivers',
    lga: 'Port Harcourt',
    religion: 'Christianity',
    language: 'English, Ikwerre',
    address: '12 Trans Amadi, Port Harcourt',
    phone: '08090123456',
    email: 'emmanuel.nwosu@school.edu',
    photo: null,
    className: 'SS3A',
    department: 'Commercial',
    admissionDate: '2021-09-01',
    admissionNumber: 'ADM/2021/078',
    status: 'graduated',
    previousSchool: 'Port Harcourt Model School',
    guardians: [
      guardian({ id: 'g7', fullName: 'Dr. Peter Nwosu', relationship: 'Father', phone: '08012345999', email: 'peter.nwosu@email.com', occupation: 'Doctor', address: '12 Trans Amadi, Port Harcourt', isPrimary: true }),
    ],
    medicalRecord: { ...medicalDefaults, id: 'm5', bloodGroup: 'AB+', emergencyContact: 'Dr. Peter Nwosu', emergencyPhone: '08012345999' },
    documents: defaultDocs,
    academicRecords: makeAcademicRecords('SS3A'),
    paymentHistory: makePayments(),
    attendancePercentage: 92,
    createdAt: '2021-09-01',
    updatedAt: '2025-07-15',
    lastModifiedBy: 'Admin',
  },
  {
    id: '6',
    studentId: 'STD/2025/006',
    firstName: 'Chidinma',
    lastName: 'Eze',
    middleName: 'Ngozi',
    gender: 'Female',
    dateOfBirth: '2009-12-01',
    placeOfBirth: 'Owerri',
    nationality: 'Nigerian',
    stateOfOrigin: 'Imo',
    lga: 'Owerri Municipal',
    religion: 'Christianity',
    language: 'English, Igbo',
    address: '30 Wetheral Road, Owerri',
    phone: '08034567111',
    email: 'chidinma.eze@school.edu',
    photo: null,
    className: 'SS1A',
    department: 'Science',
    admissionDate: '2023-09-01',
    admissionNumber: 'ADM/2023/025',
    status: 'active',
    previousSchool: 'Owerri Girls Secondary',
    guardians: [
      guardian({ id: 'g8', fullName: 'Mr. Emeka Eze', relationship: 'Father', phone: '08045678222', email: 'emeka.eze@email.com', occupation: 'Civil Servant', address: '30 Wetheral Road, Owerri', isPrimary: true }),
      guardian({ id: 'g9', fullName: 'Mrs. Ada Eze', relationship: 'Mother', phone: '08056789333', email: 'ada.eze@email.com', occupation: 'Trader', address: '30 Wetheral Road, Owerri' }),
    ],
    medicalRecord: { ...medicalDefaults, id: 'm6', bloodGroup: 'A-', genotype: 'AS', allergies: ['Peanuts'], emergencyContact: 'Mr. Emeka Eze', emergencyPhone: '08045678222', notes: 'Allergic to peanuts. Epipen kept in sick bay.' },
    documents: defaultDocs,
    academicRecords: makeAcademicRecords('SS1A'),
    paymentHistory: makePayments(),
    attendancePercentage: 94,
    createdAt: '2023-09-01',
    updatedAt: '2025-10-14',
    lastModifiedBy: 'Admin',
  },
];

export const mockClasses: ClassInfo[] = [
  { id: 'c1', className: 'JS1A', department: 'General', classTeacher: 'Mrs. Adebayo', totalStudents: 35, maleCount: 18, femaleCount: 17, averageAttendance: 91, averageScore: 68 },
  { id: 'c2', className: 'JS2A', department: 'General', classTeacher: 'Mr. Okafor', totalStudents: 32, maleCount: 16, femaleCount: 16, averageAttendance: 89, averageScore: 72 },
  { id: 'c3', className: 'JS3A', department: 'General', classTeacher: 'Mrs. Ibrahim', totalStudents: 30, maleCount: 14, femaleCount: 16, averageAttendance: 87, averageScore: 70 },
  { id: 'c4', className: 'SS1A', department: 'Science', classTeacher: 'Mr. Eze', totalStudents: 28, maleCount: 15, femaleCount: 13, averageAttendance: 93, averageScore: 75 },
  { id: 'c5', className: 'SS1B', department: 'Arts', classTeacher: 'Mrs. Williams', totalStudents: 30, maleCount: 12, femaleCount: 18, averageAttendance: 90, averageScore: 71 },
  { id: 'c6', className: 'SS2A', department: 'Science', classTeacher: 'Dr. Ahmed', totalStudents: 27, maleCount: 14, femaleCount: 13, averageAttendance: 94, averageScore: 78 },
  { id: 'c7', className: 'SS3A', department: 'Commercial', classTeacher: 'Mr. Johnson', totalStudents: 25, maleCount: 13, femaleCount: 12, averageAttendance: 92, averageScore: 74 },
];

export const mockAuditLogs: AuditLogEntry[] = [
  { id: 'al1', timestamp: '2025-10-15 14:32:45', staffName: 'Ms. Jane Wilson', staffRole: 'Admin', action: 'Viewed student profile', details: 'Accessed John Doe (STD/2025/001) academic records', studentId: '1', category: 'access' },
  { id: 'al2', timestamp: '2025-10-15 13:15:22', staffName: 'Mr. Peter Obi', staffRole: 'Bursar', action: 'Updated payment', details: 'Recorded partial payment of ₦40,000 for Blessing Adeyemi', studentId: '4', category: 'payment' },
  { id: 'al3', timestamp: '2025-10-15 11:45:10', staffName: 'Ms. Jane Wilson', staffRole: 'Admin', action: 'Updated profile', details: 'Changed phone number for Michael Okonkwo', studentId: '3', category: 'profile' },
  { id: 'al4', timestamp: '2025-10-15 10:20:33', staffName: 'Dr. Sarah Ahmed', staffRole: 'School Nurse', action: 'Updated medical record', details: 'Added allergy information for Chidinma Eze', studentId: '6', category: 'medical' },
  { id: 'al5', timestamp: '2025-10-15 09:05:17', staffName: 'Mr. David Brown', staffRole: 'Teacher', action: 'Searched student', details: 'Searched for student Michael Okonkwo', studentId: '3', category: 'access' },
  { id: 'al6', timestamp: '2025-10-14 16:30:00', staffName: 'Principal Adebayo', staffRole: 'Principal', action: 'Changed status', details: 'Suspended Blessing Adeyemi for disciplinary reasons', studentId: '4', category: 'status' },
  { id: 'al7', timestamp: '2025-10-14 15:00:00', staffName: 'Ms. Jane Wilson', staffRole: 'Admin', action: 'Uploaded document', details: 'Uploaded medical report for Michael Okonkwo', studentId: '3', category: 'document' },
  { id: 'al8', timestamp: '2025-10-14 14:00:00', staffName: 'Admin System', staffRole: 'System', action: 'Bulk export', details: 'Exported 150 student records to CSV', category: 'access' },
  { id: 'al9', timestamp: '2025-10-14 11:00:00', staffName: 'Mr. Peter Obi', staffRole: 'Bursar', action: 'Generated report', details: 'Generated fee defaulters list for SS2A', category: 'payment' },
  { id: 'al10', timestamp: '2025-10-13 09:00:00', staffName: 'Ms. Jane Wilson', staffRole: 'Admin', action: 'Updated profile', details: 'Updated guardian contact for Aisha Bello', studentId: '2', category: 'profile' },
];

// Legacy exports for backward compat
export interface Student {
  id: string;
  fullName: string;
  gender: string;
  dob: string;
  nationalId: string;
  class: string;
  academicHistory: string;
  performanceReport: { subject: string; grade: string }[];
  attendance: number;
  healthRecord: string;
  paymentHistory: { term: string; amount: number; status: string; date: string }[];
}

export interface ClassData {
  className: string;
  totalStudents: number;
  averageGrade: string;
  attendanceRate: number;
  paymentStatus: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  staffName: string;
  action: string;
}

// Map to legacy format for backward compat
export const mockLogs: LogEntry[] = mockAuditLogs.map(l => ({
  id: l.id,
  timestamp: l.timestamp,
  staffName: l.staffName,
  action: l.action,
}));
