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
  principal: {
    name: 'Principal',
    color: 'hsl(var(--role-principal))',
    description: 'Academic oversight and school management',
    icon: 'Crown',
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
  hod: {
    name: 'HOD',
    color: 'hsl(var(--role-hod))',
    description: 'Department head and curriculum oversight',
    icon: 'Award',
  },
};
