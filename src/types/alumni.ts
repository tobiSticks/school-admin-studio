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
  school_id: string;
  name: string;
  email: string;
  phone: string;
  year_of_graduation: number;
  class_set: string;
  gender: string;
  status: string;
  occupation?: string;
  company?: string;
  location_state?: string;
  location_city?: string;
  photo_url?: string;
  bio?: string;
  date_added: string;
  created_at?: string;
  updated_at?: string;
}

export interface ClassSet {
  id: string;
  school_id: string;
  name: string;
  year: string;
  motto?: string;
  class_rep_name?: string;
  class_rep_phone?: string;
  member_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface AlumniEvent {
  id: string;
  school_id: string;
  title: string;
  description: string;
  event_type: string;
  date: string;
  end_date?: string;
  location: string;
  organizer: string;
  budget?: number;
  status: string;
  attendee_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface EventAttendee {
  id: string;
  school_id: string;
  event_id: string;
  alumni_id: string;
  rsvp_status: string;
  checked_in: boolean;
  created_at?: string;
}

export interface Donation {
  id: string;
  school_id: string;
  project_name: string;
  description: string;
  target_amount: number;
  current_amount: number;
  deadline?: string;
  status: string;
  category: string;
  created_at?: string;
  updated_at?: string;
}

export interface Pledge {
  id: string;
  school_id: string;
  donation_id: string;
  alumni_id?: string;
  alumni_name: string;
  amount: number;
  payment_status: string;
  payment_reference?: string;
  date: string;
  created_at?: string;
}

export interface Announcement {
  id: string;
  school_id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  recipients: string;
  target_class_set?: string;
  priority: string;
  created_at?: string;
}
