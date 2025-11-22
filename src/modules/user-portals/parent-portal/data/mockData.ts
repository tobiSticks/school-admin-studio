import { 
  ChildInfo, 
  AcademicPerformance, 
  AttendanceRecord, 
  AttendanceSummary,
  FeeRecord, 
  Announcement, 
  TeacherMessage, 
  EventCalendar,
  TransportInfo,
  ParentDashboardStats 
} from '../types';

// Mock children data - aligned with existing student data
export const mockChildren: ChildInfo[] = [
  {
    id: 'CHILD001',
    studentId: 'STD001',
    name: 'Sarah Johnson',
    class: 'JSS 3',
    section: 'A',
    rollNumber: '001',
    academicYear: '2024/2025',
  },
  {
    id: 'CHILD002',
    studentId: 'STD002',
    name: 'David Johnson',
    class: 'Primary 5',
    section: 'B',
    rollNumber: '023',
    academicYear: '2024/2025',
  },
];

// Dashboard statistics
export const mockDashboardStats: ParentDashboardStats = {
  totalChildren: 2,
  pendingFees: 45000,
  upcomingEvents: 3,
  unreadMessages: 5,
};

// Academic performance data
export const mockAcademicPerformance: AcademicPerformance[] = [
  {
    studentId: 'STD001',
    term: 'First Term',
    subjects: [
      { subject: 'Mathematics', ca1: 18, ca2: 20, exam: 52, total: 90, grade: 'A', remark: 'Excellent' },
      { subject: 'English Language', ca1: 16, ca2: 18, exam: 50, total: 84, grade: 'A', remark: 'Excellent' },
      { subject: 'Basic Science', ca1: 17, ca2: 19, exam: 48, total: 84, grade: 'A', remark: 'Excellent' },
      { subject: 'Basic Technology', ca1: 15, ca2: 17, exam: 46, total: 78, grade: 'B', remark: 'Very Good' },
      { subject: 'Social Studies', ca1: 18, ca2: 19, exam: 50, total: 87, grade: 'A', remark: 'Excellent' },
      { subject: 'Civic Education', ca1: 16, ca2: 18, exam: 48, total: 82, grade: 'A', remark: 'Excellent' },
      { subject: 'Computer Studies', ca1: 19, ca2: 20, exam: 54, total: 93, grade: 'A', remark: 'Excellent' },
      { subject: 'Home Economics', ca1: 17, ca2: 18, exam: 47, total: 82, grade: 'A', remark: 'Excellent' },
    ],
    overallAverage: 85,
    position: 2,
    totalStudents: 45,
    remarks: 'Excellent performance. Keep it up!',
  },
  {
    studentId: 'STD002',
    term: 'First Term',
    subjects: [
      { subject: 'Mathematics', ca1: 15, ca2: 16, exam: 42, total: 73, grade: 'B', remark: 'Very Good' },
      { subject: 'English Language', ca1: 14, ca2: 15, exam: 40, total: 69, grade: 'C', remark: 'Good' },
      { subject: 'Basic Science', ca1: 16, ca2: 17, exam: 44, total: 77, grade: 'B', remark: 'Very Good' },
      { subject: 'Basic Technology', ca1: 13, ca2: 14, exam: 38, total: 65, grade: 'C', remark: 'Good' },
      { subject: 'Social Studies', ca1: 15, ca2: 16, exam: 43, total: 74, grade: 'B', remark: 'Very Good' },
    ],
    overallAverage: 72,
    position: 12,
    totalStudents: 40,
    remarks: 'Good effort. More practice needed in English.',
  },
];

// Attendance records
export const mockAttendanceRecords: AttendanceRecord[] = [
  { studentId: 'STD001', date: '2024-11-20', status: 'Present' },
  { studentId: 'STD001', date: '2024-11-21', status: 'Present' },
  { studentId: 'STD001', date: '2024-11-22', status: 'Present' },
  { studentId: 'STD002', date: '2024-11-20', status: 'Present' },
  { studentId: 'STD002', date: '2024-11-21', status: 'Absent', remarks: 'Sick' },
  { studentId: 'STD002', date: '2024-11-22', status: 'Present' },
];

export const mockAttendanceSummary: AttendanceSummary[] = [
  {
    studentId: 'STD001',
    totalDays: 85,
    present: 82,
    absent: 2,
    late: 1,
    excused: 2,
    percentage: 96,
  },
  {
    studentId: 'STD002',
    totalDays: 85,
    present: 78,
    absent: 5,
    late: 2,
    excused: 3,
    percentage: 92,
  },
];

// Fee records
export const mockFeeRecords: FeeRecord[] = [
  {
    id: 'FEE001',
    studentId: 'STD001',
    term: 'First Term',
    academicYear: '2024/2025',
    feeType: 'Tuition Fee',
    amount: 85000,
    paid: 85000,
    balance: 0,
    dueDate: '2024-09-30',
    status: 'Paid',
    paymentDate: '2024-09-15',
  },
  {
    id: 'FEE002',
    studentId: 'STD001',
    term: 'Second Term',
    academicYear: '2024/2025',
    feeType: 'Tuition Fee',
    amount: 85000,
    paid: 40000,
    balance: 45000,
    dueDate: '2024-12-31',
    status: 'Partial',
  },
  {
    id: 'FEE003',
    studentId: 'STD002',
    term: 'First Term',
    academicYear: '2024/2025',
    feeType: 'Tuition Fee',
    amount: 75000,
    paid: 75000,
    balance: 0,
    dueDate: '2024-09-30',
    status: 'Paid',
    paymentDate: '2024-09-10',
  },
  {
    id: 'FEE004',
    studentId: 'STD002',
    term: 'Second Term',
    academicYear: '2024/2025',
    feeType: 'Tuition Fee',
    amount: 75000,
    paid: 75000,
    balance: 0,
    dueDate: '2024-12-31',
    status: 'Paid',
    paymentDate: '2024-11-20',
  },
];

// Announcements
export const mockAnnouncements: Announcement[] = [
  {
    id: 'ANN001',
    title: 'Mid-Term Break Notice',
    message: 'School will be closed from December 15-20 for mid-term break. Resumption is on December 21, 2024.',
    type: 'General',
    date: '2024-11-20',
    priority: 'High',
    targetAudience: ['All Parents'],
  },
  {
    id: 'ANN002',
    title: 'PTA Meeting',
    message: 'PTA meeting scheduled for December 5, 2024 at 10:00 AM in the school hall. Attendance is mandatory.',
    type: 'Event',
    date: '2024-11-18',
    priority: 'High',
    targetAudience: ['All Parents'],
  },
  {
    id: 'ANN003',
    title: 'Second Term Fee Payment',
    message: 'Parents are reminded to pay second term fees before December 31, 2024 to avoid late payment charges.',
    type: 'Fee',
    date: '2024-11-15',
    priority: 'Medium',
    targetAudience: ['All Parents'],
  },
];

// Teacher messages
export const mockTeacherMessages: TeacherMessage[] = [
  {
    id: 'MSG001',
    studentId: 'STD001',
    teacherName: 'Mrs. Adebayo',
    subject: 'Mathematics',
    message: 'Sarah has shown excellent improvement in her algebra skills. Well done!',
    date: '2024-11-20',
    read: false,
    priority: 'Medium',
  },
  {
    id: 'MSG002',
    studentId: 'STD001',
    teacherName: 'Mr. Okonkwo',
    subject: 'English Language',
    message: 'Please ensure Sarah practices reading comprehension at home. I have sent some exercises.',
    date: '2024-11-18',
    read: false,
    priority: 'Medium',
  },
  {
    id: 'MSG003',
    studentId: 'STD002',
    teacherName: 'Mrs. Ibrahim',
    subject: 'English Language',
    message: 'David needs extra help with essay writing. Please schedule a meeting.',
    date: '2024-11-17',
    read: false,
    priority: 'High',
  },
];

// Event calendar
export const mockEventCalendar: EventCalendar[] = [
  {
    id: 'EVT001',
    title: 'PTA Meeting',
    description: 'Monthly PTA meeting to discuss student progress and school activities',
    date: '2024-12-05',
    time: '10:00 AM',
    location: 'School Hall',
    type: 'PTA',
    mandatory: true,
  },
  {
    id: 'EVT002',
    title: 'Inter-House Sports Competition',
    description: 'Annual sports day featuring various athletic events',
    date: '2024-12-10',
    time: '8:00 AM',
    location: 'School Sports Field',
    type: 'Sports',
    mandatory: false,
  },
  {
    id: 'EVT003',
    title: 'End of Term Examination',
    description: 'Second term examination begins',
    date: '2024-12-15',
    time: '8:00 AM',
    location: 'All Classrooms',
    type: 'Exam',
    mandatory: true,
  },
];

// Transport information
export const mockTransportInfo: TransportInfo[] = [
  {
    studentId: 'STD001',
    routeNumber: 'RT-05',
    routeName: 'Victoria Island - Lekki Route',
    pickupPoint: 'Oniru Bus Stop',
    pickupTime: '6:30 AM',
    dropTime: '4:00 PM',
    driverName: 'Mr. Chukwuemeka Eze',
    driverPhone: '+234 803 456 7890',
    vehicleNumber: 'LAG-234-XY',
    status: 'Active',
  },
  {
    studentId: 'STD002',
    routeNumber: 'RT-05',
    routeName: 'Victoria Island - Lekki Route',
    pickupPoint: 'Oniru Bus Stop',
    pickupTime: '6:30 AM',
    dropTime: '4:00 PM',
    driverName: 'Mr. Chukwuemeka Eze',
    driverPhone: '+234 803 456 7890',
    vehicleNumber: 'LAG-234-XY',
    status: 'Active',
  },
];
