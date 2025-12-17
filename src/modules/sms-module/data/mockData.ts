import { SMSMessage, SMSTemplate, SMSGateway, SMSRecipient, SMSStats } from '../types';

export const mockSMSStats: SMSStats = {
  totalSent: 12450,
  totalDelivered: 11890,
  totalFailed: 320,
  totalPending: 240,
  balance: 45000,
  currency: '₦',
};

export const mockGateways: SMSGateway[] = [
  {
    id: '1',
    name: 'MTN Nigeria SMS',
    provider: 'mtn_nigeria',
    isActive: true,
    isDefault: true,
    senderId: 'SCHOOL',
    balance: 50000,
    currency: '₦',
    mtnApiUrl: 'https://api.mtn.com/sms/v1',
    mtnAppId: '',
    mtnUsername: '',
    mtnPassword: '',
  },
  {
    id: '2',
    name: 'Termii Gateway',
    provider: 'termii',
    isActive: false,
    isDefault: false,
    senderId: 'SCHOOL',
    balance: 45000,
    currency: '₦',
  },
  {
    id: '3',
    name: 'Africa\'s Talking',
    provider: 'africas_talking',
    isActive: false,
    isDefault: false,
    senderId: 'EDUMANAGE',
    balance: 0,
    currency: '₦',
  },
  {
    id: '4',
    name: 'Twilio',
    provider: 'twilio',
    isActive: false,
    isDefault: false,
    senderId: '+1234567890',
    balance: 0,
    currency: '$',
  },
];

export const mockTemplates: SMSTemplate[] = [
  {
    id: '1',
    name: 'Fee Reminder',
    message: 'Dear Parent, this is a reminder that your ward\'s school fees of {amount} is due on {date}. Please make payment to avoid disruption. Thank you.',
    category: 'fees',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Attendance Alert',
    message: 'Dear Parent, your ward {student_name} was marked {status} today {date}. Please contact the school if you have any concerns.',
    category: 'attendance',
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10',
  },
  {
    id: '3',
    name: 'Emergency Notice',
    message: 'URGENT: {message}. Please contact the school immediately. Thank you for your cooperation.',
    category: 'emergency',
    createdAt: '2024-01-08',
    updatedAt: '2024-01-08',
  },
  {
    id: '4',
    name: 'Event Invitation',
    message: 'Dear {recipient}, you are cordially invited to {event_name} on {date} at {time}. Venue: {venue}. We look forward to seeing you.',
    category: 'events',
    createdAt: '2024-01-05',
    updatedAt: '2024-01-05',
  },
  {
    id: '5',
    name: 'Exam Results',
    message: 'Dear Parent, {student_name}\'s {term} examination results are now available. Please log in to the parent portal to view the results.',
    category: 'academic',
    createdAt: '2024-01-03',
    updatedAt: '2024-01-03',
  },
];

export const mockMessages: SMSMessage[] = [
  {
    id: '1',
    recipients: ['all_parents'],
    recipientType: 'parents',
    recipientCount: 450,
    message: 'Dear Parents, school resumes on Monday 8th January 2024. Please ensure your wards are in school by 7:30am.',
    status: 'sent',
    sentAt: '2024-01-05T08:30:00',
    createdBy: 'Admin User',
    deliveredCount: 445,
    failedCount: 5,
  },
  {
    id: '2',
    recipients: ['all_students'],
    recipientType: 'students',
    recipientCount: 520,
    message: 'Reminder: Mid-term exams begin next week. Please prepare adequately.',
    status: 'sent',
    sentAt: '2024-01-10T10:00:00',
    createdBy: 'Academic Coordinator',
    deliveredCount: 512,
    failedCount: 8,
  },
  {
    id: '3',
    recipients: ['all_staff'],
    recipientType: 'staff',
    recipientCount: 65,
    message: 'Staff meeting scheduled for Friday at 2pm in the conference room. Attendance is mandatory.',
    status: 'sent',
    sentAt: '2024-01-12T14:00:00',
    createdBy: 'Principal',
    deliveredCount: 65,
    failedCount: 0,
  },
  {
    id: '4',
    recipients: ['selected'],
    recipientType: 'custom',
    recipientCount: 25,
    message: 'Fee payment reminder: Please settle outstanding balance to avoid disruption.',
    status: 'partial',
    sentAt: '2024-01-14T09:00:00',
    createdBy: 'Bursar',
    deliveredCount: 22,
    failedCount: 3,
  },
];

export const mockStudents: SMSRecipient[] = [
  { id: 's1', name: 'John Doe', phone: '+2348012345678', type: 'student', class: 'JSS 1A' },
  { id: 's2', name: 'Jane Smith', phone: '+2348023456789', type: 'student', class: 'JSS 1B' },
  { id: 's3', name: 'Michael Johnson', phone: '+2348034567890', type: 'student', class: 'JSS 2A' },
  { id: 's4', name: 'Sarah Williams', phone: '+2348045678901', type: 'student', class: 'JSS 2B' },
  { id: 's5', name: 'David Brown', phone: '+2348056789012', type: 'student', class: 'SS 1A' },
];

export const mockParents: SMSRecipient[] = [
  { id: 'p1', name: 'Mr. Doe', phone: '+2348112345678', type: 'parent' },
  { id: 'p2', name: 'Mrs. Smith', phone: '+2348123456789', type: 'parent' },
  { id: 'p3', name: 'Mr. Johnson', phone: '+2348134567890', type: 'parent' },
  { id: 'p4', name: 'Mrs. Williams', phone: '+2348145678901', type: 'parent' },
  { id: 'p5', name: 'Mr. Brown', phone: '+2348156789012', type: 'parent' },
];

export const mockStaff: SMSRecipient[] = [
  { id: 'st1', name: 'Dr. Adams', phone: '+2348212345678', type: 'staff', department: 'Administration' },
  { id: 'st2', name: 'Mrs. Peters', phone: '+2348223456789', type: 'staff', department: 'Teaching' },
  { id: 'st3', name: 'Mr. Okonkwo', phone: '+2348234567890', type: 'staff', department: 'Finance' },
  { id: 'st4', name: 'Miss Adeyemi', phone: '+2348245678901', type: 'staff', department: 'Teaching' },
  { id: 'st5', name: 'Mr. Ibrahim', phone: '+2348256789012', type: 'staff', department: 'Security' },
];
