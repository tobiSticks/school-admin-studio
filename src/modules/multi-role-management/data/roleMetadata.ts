/**
 * Role Metadata
 * Display information for each role type
 * Used for badges, colors, and descriptions
 */

import { RoleMetadata, RoleType } from '@/modules/multi-role-management/types/roles';

export const roleMetadata: Record<RoleType, RoleMetadata> = {
  admin: {
    name: 'Administrator',
    color: 'hsl(var(--role-admin))',
    description: 'Full system access and role management',
    icon: 'Shield',
  },
  board_member: {
    name: 'Board Member',
    color: 'hsl(var(--role-board-member))',
    description: 'Governance and strategic oversight',
    icon: 'Users',
  },
  principal: {
    name: 'Principal',
    color: 'hsl(var(--role-principal))',
    description: 'Academic oversight and school management',
    icon: 'Crown',
  },
  vice_principal: {
    name: 'Vice Principal',
    color: 'hsl(var(--role-vice-principal))',
    description: 'Assistant to principal, academic operations',
    icon: 'UserCog',
  },
  school_administrator: {
    name: 'School Administrator',
    color: 'hsl(var(--role-school-administrator))',
    description: 'Day-to-day administrative operations',
    icon: 'Briefcase',
  },
  bursar: {
    name: 'Bursar',
    color: 'hsl(var(--role-bursar))',
    description: 'Financial management and budgeting',
    icon: 'Wallet',
  },
  accountant: {
    name: 'Accountant',
    color: 'hsl(var(--role-accountant))',
    description: 'Financial records and transactions',
    icon: 'Calculator',
  },
  admissions_officer: {
    name: 'Admissions Officer',
    color: 'hsl(var(--role-admissions-officer))',
    description: 'Student admissions and enrollment',
    icon: 'UserPlus',
  },
  academic_coordinator: {
    name: 'Academic Coordinator',
    color: 'hsl(var(--role-academic-coordinator))',
    description: 'Academic programs and curriculum oversight',
    icon: 'GraduationCap',
  },
  examination_officer: {
    name: 'Examination Officer',
    color: 'hsl(var(--role-examination-officer))',
    description: 'Examination management and results',
    icon: 'FileText',
  },
  curriculum_coordinator: {
    name: 'Curriculum Coordinator',
    color: 'hsl(var(--role-curriculum-coordinator))',
    description: 'Curriculum development and standards',
    icon: 'BookCheck',
  },
  ict_officer: {
    name: 'ICT Officer',
    color: 'hsl(var(--role-ict-officer))',
    description: 'IT infrastructure and digital systems',
    icon: 'Monitor',
  },
  teacher: {
    name: 'Teacher',
    color: 'hsl(var(--role-teacher))',
    description: 'Classroom management and student records',
    icon: 'BookOpen',
  },
  librarian: {
    name: 'Librarian',
    color: 'hsl(var(--role-librarian))',
    description: 'Library resources and inventory',
    icon: 'Library',
  },
  guidance_counsellor: {
    name: 'Guidance Counsellor',
    color: 'hsl(var(--role-guidance-counsellor))',
    description: 'Student counseling and career guidance',
    icon: 'HeartHandshake',
  },
  lab_technician: {
    name: 'Lab Technician',
    color: 'hsl(var(--role-lab-technician))',
    description: 'Laboratory equipment and experiments',
    icon: 'Microscope',
  },
  hostel_warden: {
    name: 'Hostel Warden',
    color: 'hsl(var(--role-hostel-warden))',
    description: 'Boarding facilities and student welfare',
    icon: 'Home',
  },
  school_doctor: {
    name: 'School Doctor',
    color: 'hsl(var(--role-school-doctor))',
    description: 'Medical care and health services',
    icon: 'Stethoscope',
  },
  school_nurse: {
    name: 'School Nurse',
    color: 'hsl(var(--role-school-nurse))',
    description: 'Health monitoring and first aid',
    icon: 'Cross',
  },
  clinic_staff: {
    name: 'Clinic Staff',
    color: 'hsl(var(--role-clinic-staff))',
    description: 'Clinic operations and patient support',
    icon: 'Hospital',
  },
  transport_manager: {
    name: 'Transport Manager',
    color: 'hsl(var(--role-transport-manager))',
    description: 'School transportation and logistics',
    icon: 'Bus',
  },
  front_desk: {
    name: 'Front Desk',
    color: 'hsl(var(--role-front-desk))',
    description: 'Reception and visitor management',
    icon: 'Phone',
  },
  hr_officer: {
    name: 'HR Officer',
    color: 'hsl(var(--role-hr-officer))',
    description: 'Human resources and staff management',
    icon: 'Users2',
  },
  storekeeper: {
    name: 'Storekeeper',
    color: 'hsl(var(--role-storekeeper))',
    description: 'Inventory and supplies management',
    icon: 'Package',
  },
  procurement_officer: {
    name: 'Procurement Officer',
    color: 'hsl(var(--role-procurement-officer))',
    description: 'Purchasing and vendor management',
    icon: 'ShoppingCart',
  },
  chief_security_officer: {
    name: 'Chief Security Officer',
    color: 'hsl(var(--role-chief-security-officer))',
    description: 'Security operations and campus safety',
    icon: 'ShieldCheck',
  },
  external_auditor: {
    name: 'External Auditor',
    color: 'hsl(var(--role-external-auditor))',
    description: 'Financial audits and compliance',
    icon: 'FileSearch',
  },
  hod: {
    name: 'HOD',
    color: 'hsl(var(--role-hod))',
    description: 'Department head and curriculum oversight',
    icon: 'Award',
  },
};
