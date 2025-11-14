/**
 * Mock Staff Data
 * Sample staff members with various role assignments
 * Demonstrates multi-role access functionality
 */

import { StaffMember } from '../types/roles';

export const mockStaffData: StaffMember[] = [
  {
    id: '1',
    name: 'Adebayo Ogunlesi',
    email: 'adebayo.ogunlesi@school.edu.ng',
    primaryRole: 'admin',
    assignedRoles: ['admin', 'principal'],
    employeeId: 'EMP001',
  },
  {
    id: '2',
    name: 'Chioma Nwosu',
    email: 'chioma.nwosu@school.edu.ng',
    primaryRole: 'bursar',
    assignedRoles: ['bursar', 'accountant'], // Bursar with accountant access
    employeeId: 'EMP002',
  },
  {
    id: '3',
    name: 'Ibrahim Musa',
    email: 'ibrahim.musa@school.edu.ng',
    primaryRole: 'accountant',
    assignedRoles: ['accountant'],
    employeeId: 'EMP003',
  },
  {
    id: '4',
    name: 'Funmilayo Adeyemi',
    email: 'funmilayo.adeyemi@school.edu.ng',
    primaryRole: 'teacher',
    assignedRoles: ['teacher', 'hod'],
    department: 'Mathematics',
    employeeId: 'EMP004',
  },
  {
    id: '5',
    name: 'Emeka Okafor',
    email: 'emeka.okafor@school.edu.ng',
    primaryRole: 'librarian',
    assignedRoles: ['librarian'],
    employeeId: 'EMP005',
  },
  {
    id: '6',
    name: 'Blessing Eze',
    email: 'blessing.eze@school.edu.ng',
    primaryRole: 'principal',
    assignedRoles: ['principal', 'teacher'],
    employeeId: 'EMP006',
  },
  {
    id: '7',
    name: 'Yusuf Abdullahi',
    email: 'yusuf.abdullahi@school.edu.ng',
    primaryRole: 'teacher',
    assignedRoles: ['teacher'],
    department: 'English',
    employeeId: 'EMP007',
  },
];
