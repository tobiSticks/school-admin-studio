/**
 * Role Types for Nigerian School Management System
 * Defines all available roles and staff member structure
 */

// Available roles in the school system
export type RoleType = 
  | 'admin'
  | 'board_member'
  | 'principal' 
  | 'vice_principal'
  | 'school_administrator'
  | 'bursar'
  | 'accountant'
  | 'admissions_officer'
  | 'academic_coordinator'
  | 'examination_officer'
  | 'curriculum_coordinator'
  | 'ict_officer'
  | 'teacher'
  | 'librarian'
  | 'guidance_counsellor'
  | 'lab_technician'
  | 'hostel_warden'
  | 'school_doctor'
  | 'school_nurse'
  | 'clinic_staff'
  | 'transport_manager'
  | 'front_desk'
  | 'hr_officer'
  | 'storekeeper'
  | 'procurement_officer'
  | 'chief_security_officer'
  | 'external_auditor'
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
