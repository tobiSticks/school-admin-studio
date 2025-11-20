export type UserRole = 'admin' | 'staff' | 'alumni';

export type StaffPermission = 
  | 'alumni_records'
  | 'class_sets'
  | 'events'
  | 'donations'
  | 'announcements';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  permissions?: StaffPermission[];
}

export interface Alumni {
  id: string;
  name: string;
  email: string;
  phone: string;
  yearOfGraduation: number;
  classSet: string;
  gender: 'male' | 'female';
  status: 'active' | 'inactive' | 'archived';
  occupation?: string;
  photo?: string;
  bio?: string;
  dateAdded: string;
}

export interface ClassSet {
  id: string;
  name: string;
  year: string;
  members: string[]; // Alumni IDs
  createdAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  location: string;
  organizer: string;
  attendees: string[]; // Alumni IDs
  createdAt: string;
}

export interface Donation {
  id: string;
  projectName: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  pledges: Pledge[];
  deadline: string;
  status: 'active' | 'completed' | 'cancelled';
}

export interface Pledge {
  id: string;
  alumniId: string;
  alumniName: string;
  amount: number;
  date: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  recipients: 'all' | 'alumni' | 'staff';
}
