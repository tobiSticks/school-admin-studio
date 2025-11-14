/**
 * Role Types for Nigerian School Management System
 * Defines all available roles and staff member structure
 */

// Available roles in the school system
export type RoleType = 
  | 'admin'
  | 'principal' 
  | 'bursar'
  | 'accountant'
  | 'teacher'
  | 'librarian'
  | 'hod'; // Head of Department

// Staff member interface
export interface StaffMember {
  id: string;
  name: string;
  email: string;
  primaryRole: RoleType; // Main designation
  assignedRoles: RoleType[]; // All roles the staff can access
  department?: string;
  employeeId: string;
}

// Role metadata for display purposes
export interface RoleMetadata {
  name: string;
  color: string;
  description: string;
  icon: string;
}
