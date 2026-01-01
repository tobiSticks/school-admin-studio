export interface User {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'suspended' | 'sanctioned';
  lastLogin: string;
  ipAddress: string;
}

export interface Sanction {
  id: string;
  userId: string;
  userName: string;
  email: string;
  reason: string;
  date: string;
  suspiciousLogins: number;
}

export interface IPLog {
  id: string;
  userId: string;
  userName: string;
  ipAddress: string;
  location: string;
  timestamp: string;
  status: 'normal' | 'suspicious';
}

export const mockUsers: User[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice.johnson@school.edu',
    status: 'active',
    lastLogin: '2025-10-22 09:15:23',
    ipAddress: '192.168.1.105',
  },
  {
    id: '2',
    name: 'Bob Smith',
    email: 'bob.smith@school.edu',
    status: 'suspended',
    lastLogin: '2025-10-21 14:32:11',
    ipAddress: '192.168.1.122',
  },
  {
    id: '3',
    name: 'Carol Williams',
    email: 'carol.williams@school.edu',
    status: 'active',
    lastLogin: '2025-10-22 08:45:00',
    ipAddress: '192.168.1.89',
  },
  {
    id: '4',
    name: 'David Brown',
    email: 'david.brown@school.edu',
    status: 'sanctioned',
    lastLogin: '2025-10-20 16:20:45',
    ipAddress: '103.45.122.88',
  },
  {
    id: '5',
    name: 'Emma Davis',
    email: 'emma.davis@school.edu',
    status: 'active',
    lastLogin: '2025-10-22 10:05:12',
    ipAddress: '192.168.1.67',
  },
  {
    id: '6',
    name: 'Frank Miller',
    email: 'frank.miller@school.edu',
    status: 'suspended',
    lastLogin: '2025-10-19 11:22:33',
    ipAddress: '192.168.1.201',
  },
];

export const mockSanctions: Sanction[] = [
  {
    id: '1',
    userId: '4',
    userName: 'David Brown',
    email: 'david.brown@school.edu',
    reason: 'Multiple failed login attempts from different locations',
    date: '2025-10-20',
    suspiciousLogins: 7,
  },
  {
    id: '2',
    userId: '7',
    userName: 'Grace Lee',
    email: 'grace.lee@school.edu',
    reason: 'Unusual login pattern detected',
    date: '2025-10-21',
    suspiciousLogins: 4,
  },
];

export const mockIPLogs: IPLog[] = [
  {
    id: '1',
    userId: '1',
    userName: 'Alice Johnson',
    ipAddress: '192.168.1.105',
    location: 'Campus Library',
    timestamp: '2025-10-22 09:15:23',
    status: 'normal',
  },
  {
    id: '2',
    userId: '4',
    userName: 'David Brown',
    ipAddress: '103.45.122.88',
    location: 'Unknown (Foreign IP)',
    timestamp: '2025-10-20 16:20:45',
    status: 'suspicious',
  },
  {
    id: '3',
    userId: '3',
    userName: 'Carol Williams',
    ipAddress: '192.168.1.89',
    location: 'Classroom B12',
    timestamp: '2025-10-22 08:45:00',
    status: 'normal',
  },
  {
    id: '4',
    userId: '4',
    userName: 'David Brown',
    ipAddress: '87.120.45.99',
    location: 'Unknown (Foreign IP)',
    timestamp: '2025-10-20 15:10:22',
    status: 'suspicious',
  },
  {
    id: '5',
    userId: '5',
    userName: 'Emma Davis',
    ipAddress: '192.168.1.67',
    location: 'Administration Building',
    timestamp: '2025-10-22 10:05:12',
    status: 'normal',
  },
  {
    id: '6',
    userId: '2',
    userName: 'Bob Smith',
    ipAddress: '192.168.1.122',
    location: 'Student Center',
    timestamp: '2025-10-21 14:32:11',
    status: 'normal',
  },
  {
    id: '7',
    userId: '7',
    userName: 'Grace Lee',
    ipAddress: '45.88.210.33',
    location: 'Unknown (VPN Detected)',
    timestamp: '2025-10-21 22:45:10',
    status: 'suspicious',
  },
];
