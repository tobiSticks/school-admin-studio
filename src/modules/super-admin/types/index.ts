/**
 * Super Admin Types
 * Types for multi-tenancy school management
 */

export interface School {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
  website?: string;
  logo?: string;
  status: 'active' | 'inactive' | 'suspended';
  subscriptionPlan: 'basic' | 'standard' | 'premium' | 'enterprise';
  subscriptionStatus: 'active' | 'expired' | 'trial';
  studentCount: number;
  staffCount: number;
  createdAt: string;
  expiresAt: string;
}

export interface SuperAdmin {
  id: string;
  name: string;
  email: string;
  role: 'super_admin';
  avatar?: string;
  lastLogin?: string;
}

export interface DashboardStats {
  totalSchools: number;
  activeSchools: number;
  totalStudents: number;
  totalStaff: number;
  monthlyRevenue: number;
  activeSubscriptions: number;
}

export interface ActivityLog {
  id: string;
  action: string;
  schoolId?: string;
  schoolName?: string;
  performedBy: string;
  timestamp: string;
  details?: string;
}
