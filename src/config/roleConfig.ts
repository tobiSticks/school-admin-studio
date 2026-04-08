/**
 * Role Configuration Map
 * Centralizes metadata for all 13 portal roles used in EduBridge SMS.
 */

import {
  Users,
  GraduationCap,
  BookOpen,
  Library,
  Wallet,
  Calculator,
  Briefcase,
  Crown,
  Shield,
  UserCog,
  ClipboardCheck,
  Landmark,
  type LucideIcon,
} from 'lucide-react';

export type PortalRole =
  | 'parent'
  | 'student'
  | 'teacher'
  | 'librarian'
  | 'bursar'
  | 'accountant'
  | 'hod'
  | 'principal'
  | 'vice_principal'
  | 'admin'
  | 'hr'
  | 'examination_officer'
  | 'ministry_of_education';

export interface RoleConfig {
  label: string;
  defaultRoute: string;
  icon: LucideIcon;
  color: string;
  permissions: string[];
  demoEmail: string;
}

export const ROLE_CONFIG: Record<PortalRole, RoleConfig> = {
  parent: {
    label: 'Parent',
    defaultRoute: '/communication/parent-portal',
    icon: Users,
    color: 'text-blue-500',
    permissions: ['view_child_grades', 'view_attendance', 'pay_fees'],
    demoEmail: 'parent@demo.com',
  },
  student: {
    label: 'Student',
    defaultRoute: '/communication/student-portal',
    icon: GraduationCap,
    color: 'text-green-500',
    permissions: ['view_grades', 'submit_assignments', 'view_timetable'],
    demoEmail: 'student@demo.com',
  },
  teacher: {
    label: 'Teacher',
    defaultRoute: '/communication/teacher-portal',
    icon: BookOpen,
    color: 'text-purple-500',
    permissions: ['manage_grades', 'manage_attendance', 'create_assignments'],
    demoEmail: 'teacher@demo.com',
  },
  librarian: {
    label: 'Librarian',
    defaultRoute: '/academic/library',
    icon: Library,
    color: 'text-amber-500',
    permissions: ['manage_library', 'issue_books'],
    demoEmail: 'librarian@demo.com',
  },
  bursar: {
    label: 'Bursar',
    defaultRoute: '/finance/bursar-portal',
    icon: Wallet,
    color: 'text-emerald-500',
    permissions: ['manage_fees', 'view_finances', 'approve_payments'],
    demoEmail: 'bursar@demo.com',
  },
  accountant: {
    label: 'Accountant',
    defaultRoute: '/finance/accountant-portal',
    icon: Calculator,
    color: 'text-teal-500',
    permissions: ['manage_accounts', 'generate_reports', 'reconcile'],
    demoEmail: 'accountant@demo.com',
  },
  hod: {
    label: 'Head of Dept',
    defaultRoute: '/admin/academic-coordinator-portal',
    icon: Briefcase,
    color: 'text-indigo-500',
    permissions: ['manage_department', 'review_curriculum', 'supervise_teachers'],
    demoEmail: 'hod@demo.com',
  },
  principal: {
    label: 'Principal',
    defaultRoute: '/admin/principal-portal',
    icon: Crown,
    color: 'text-yellow-500',
    permissions: ['full_access', 'approve_all', 'manage_school'],
    demoEmail: 'principal@demo.com',
  },
  vice_principal: {
    label: 'Vice Principal',
    defaultRoute: '/admin/vice-principal-portal',
    icon: Shield,
    color: 'text-orange-500',
    permissions: ['manage_discipline', 'approve_leave', 'view_reports'],
    demoEmail: 'viceprincipal@demo.com',
  },
  admin: {
    label: 'Admin',
    defaultRoute: '/admin/admissions-portal',
    icon: UserCog,
    color: 'text-red-500',
    permissions: ['manage_users', 'manage_settings', 'full_access'],
    demoEmail: 'admin@demo.com',
  },
  hr: {
    label: 'HR',
    defaultRoute: '/admin/hr-portal',
    icon: Users,
    color: 'text-pink-500',
    permissions: ['manage_staff', 'manage_payroll', 'manage_leave'],
    demoEmail: 'hr@demo.com',
  },
  examination_officer: {
    label: 'Exam Officer',
    defaultRoute: '/admin/examination-officer-portal',
    icon: ClipboardCheck,
    color: 'text-cyan-500',
    permissions: ['manage_exams', 'manage_results', 'generate_transcripts'],
    demoEmail: 'examofficer@demo.com',
  },
  ministry_of_education: {
    label: 'Ministry of Education',
    defaultRoute: '/admin/ministry-portal',
    icon: Landmark,
    color: 'text-slate-500',
    permissions: ['view_schools', 'view_reports', 'audit'],
    demoEmail: 'ministry@demo.com',
  },
};

/** Ordered list of all portal roles for the demo credentials grid */
export const PORTAL_ROLES: PortalRole[] = [
  'admin',
  'principal',
  'vice_principal',
  'hod',
  'teacher',
  'student',
  'parent',
  'bursar',
  'accountant',
  'librarian',
  'hr',
  'examination_officer',
  'ministry_of_education',
];

export const getRoleConfig = (role: PortalRole): RoleConfig => ROLE_CONFIG[role];
export const getRoleLabel = (role: PortalRole): string => ROLE_CONFIG[role].label;
export const getRoleDefaultRoute = (role: PortalRole): string => ROLE_CONFIG[role].defaultRoute;
