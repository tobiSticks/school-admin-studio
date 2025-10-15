export interface Student {
  id: string;
  fullName: string;
  gender: string;
  dob: string;
  nationalId: string;
  class: string;
  academicHistory: string;
  performanceReport: {
    subject: string;
    grade: string;
  }[];
  attendance: number;
  healthRecord: string;
  paymentHistory: {
    term: string;
    amount: number;
    status: string;
    date: string;
  }[];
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

export const mockStudents: Student[] = [
  {
    id: "STD001",
    fullName: "John Doe",
    gender: "Male",
    dob: "2005-04-20",
    nationalId: "1234567890",
    class: "10B",
    academicHistory: "Excellent academic record since Grade 7",
    performanceReport: [
      { subject: "Mathematics", grade: "A" },
      { subject: "English", grade: "B" },
      { subject: "Sciences", grade: "A" },
      { subject: "History", grade: "B" },
    ],
    attendance: 95,
    healthRecord: "No major issues. Regular checkups completed.",
    paymentHistory: [
      { term: "Term 1 2025", amount: 50000, status: "Paid", date: "2025-01-15" },
      { term: "Term 2 2025", amount: 50000, status: "Paid", date: "2025-05-10" },
      { term: "Term 3 2025", amount: 50000, status: "Pending", date: "2025-09-01" },
    ],
  },
  {
    id: "STD002",
    fullName: "Jane Smith",
    gender: "Female",
    dob: "2006-08-15",
    nationalId: "0987654321",
    class: "10B",
    academicHistory: "Consistent performer with strong leadership skills",
    performanceReport: [
      { subject: "Mathematics", grade: "B" },
      { subject: "English", grade: "A" },
      { subject: "Sciences", grade: "A" },
      { subject: "History", grade: "A" },
    ],
    attendance: 98,
    healthRecord: "Excellent health. No concerns.",
    paymentHistory: [
      { term: "Term 1 2025", amount: 50000, status: "Paid", date: "2025-01-10" },
      { term: "Term 2 2025", amount: 50000, status: "Paid", date: "2025-05-05" },
      { term: "Term 3 2025", amount: 50000, status: "Paid", date: "2025-08-28" },
    ],
  },
  {
    id: "STD003",
    fullName: "Michael Johnson",
    gender: "Male",
    dob: "2005-11-03",
    nationalId: "1122334455",
    class: "10A",
    academicHistory: "Strong in sciences, needs improvement in arts",
    performanceReport: [
      { subject: "Mathematics", grade: "A" },
      { subject: "English", grade: "C" },
      { subject: "Sciences", grade: "A" },
      { subject: "History", grade: "C" },
    ],
    attendance: 88,
    healthRecord: "Minor allergies noted. Asthma inhaler required.",
    paymentHistory: [
      { term: "Term 1 2025", amount: 50000, status: "Paid", date: "2025-01-20" },
      { term: "Term 2 2025", amount: 50000, status: "Partial", date: "2025-05-15" },
      { term: "Term 3 2025", amount: 50000, status: "Pending", date: "2025-09-01" },
    ],
  },
];

export const mockClasses: ClassData[] = [
  {
    className: "10A",
    totalStudents: 30,
    averageGrade: "B+",
    attendanceRate: 92,
    paymentStatus: "85% Paid in Full",
  },
  {
    className: "10B",
    totalStudents: 28,
    averageGrade: "A-",
    attendanceRate: 96,
    paymentStatus: "92% Paid in Full",
  },
  {
    className: "11A",
    totalStudents: 32,
    averageGrade: "B",
    attendanceRate: 89,
    paymentStatus: "78% Paid in Full",
  },
];

export const mockLogs: LogEntry[] = [
  {
    id: "LOG001",
    timestamp: "2025-10-15 14:32:45",
    staffName: "Ms. Jane Wilson",
    action: "Viewed John Doe's academic record",
  },
  {
    id: "LOG002",
    timestamp: "2025-10-15 13:15:22",
    staffName: "Mr. Peter Obi",
    action: "Updated payment status for Class 10B",
  },
  {
    id: "LOG003",
    timestamp: "2025-10-15 11:45:10",
    staffName: "Ms. Jane Wilson",
    action: "Generated attendance report for Term 3",
  },
  {
    id: "LOG004",
    timestamp: "2025-10-15 10:20:33",
    staffName: "Dr. Sarah Ahmed",
    action: "Accessed Jane Smith's health records",
  },
  {
    id: "LOG005",
    timestamp: "2025-10-15 09:05:17",
    staffName: "Mr. David Brown",
    action: "Searched for student STD003",
  },
];
