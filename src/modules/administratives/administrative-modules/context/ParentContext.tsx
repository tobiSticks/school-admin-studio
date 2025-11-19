import { createContext, useContext, useState, ReactNode } from 'react';
import { Parent } from '../types';

interface ParentContextType {
  parents: Parent[];
  addParent: (parent: Parent) => void;
  updateParent: (id: string, parent: Parent) => void;
  getParentById: (id: string) => Parent | undefined;
  getParentsByStudentId: (studentId: string) => Parent[];
}

const ParentContext = createContext<ParentContextType | undefined>(undefined);

const PLACEHOLDER_PARENTS: Parent[] = [
  {
    id: 'PAR-F-001',
    name: 'Robert Johnson',
    relationship: 'Father',
    occupation: 'Engineer',
    stateOfOrigin: 'Lagos',
    nationality: 'Nigerian',
    phone: '+234 803 456 7890',
    email: 'robert.johnson@email.com',
    workplace: 'Shell Nigeria',
    residenceAddress: '45 Victoria Island, Lagos',
    studentIds: ['STD001'],
    addedDate: '2024-09-01T00:00:00.000Z',
  },
  {
    id: 'PAR-M-001',
    name: 'Mary Johnson',
    relationship: 'Mother',
    occupation: 'Teacher',
    stateOfOrigin: 'Lagos',
    nationality: 'Nigerian',
    phone: '+234 805 123 4567',
    email: 'mary.johnson@email.com',
    workplace: 'Lagos State Primary School',
    studentIds: ['STD001'],
    addedDate: '2024-09-01T00:00:00.000Z',
  },
  {
    id: 'PAR-F-002',
    name: 'Chukwudi Okafor',
    relationship: 'Father',
    occupation: 'Business Owner',
    stateOfOrigin: 'Anambra',
    nationality: 'Nigerian',
    phone: '+234 806 789 0123',
    email: 'chukwudi.okafor@email.com',
    workplace: 'Okafor Enterprises',
    residenceAddress: '12 Garki District, Abuja',
    studentIds: ['STD002'],
    addedDate: '2024-09-01T00:00:00.000Z',
  },
  {
    id: 'PAR-M-002',
    name: 'Ngozi Okafor',
    relationship: 'Mother',
    occupation: 'Nurse',
    stateOfOrigin: 'Anambra',
    nationality: 'Nigerian',
    phone: '+234 807 234 5678',
    email: 'ngozi.okafor@email.com',
    workplace: 'National Hospital Abuja',
    studentIds: ['STD002'],
    addedDate: '2024-09-01T00:00:00.000Z',
  },
  {
    id: 'PAR-F-003',
    name: 'Adewale Williams',
    relationship: 'Father',
    occupation: 'Lawyer',
    stateOfOrigin: 'Oyo',
    nationality: 'Nigerian',
    phone: '+234 808 345 6789',
    email: 'adewale.williams@email.com',
    workplace: 'Williams & Associates',
    residenceAddress: '78 Ring Road, Ibadan',
    studentIds: ['STD003'],
    addedDate: '2024-09-05T00:00:00.000Z',
  },
  {
    id: 'PAR-M-003',
    name: 'Bukola Williams',
    relationship: 'Mother',
    occupation: 'Accountant',
    stateOfOrigin: 'Oyo',
    nationality: 'Nigerian',
    phone: '+234 809 876 5432',
    email: 'bukola.williams@email.com',
    workplace: 'First Bank Nigeria',
    studentIds: ['STD003'],
    addedDate: '2024-09-05T00:00:00.000Z',
  },
  {
    id: 'PAR-F-004',
    name: 'Musa Ibrahim',
    relationship: 'Father',
    occupation: 'Civil Servant',
    stateOfOrigin: 'Kano',
    nationality: 'Nigerian',
    phone: '+234 810 234 5678',
    email: 'musa.ibrahim@email.com',
    workplace: 'Ministry of Education Kano',
    residenceAddress: '23 Sabon Gari, Kano',
    studentIds: ['STD004'],
    addedDate: '2024-09-10T00:00:00.000Z',
  },
  {
    id: 'PAR-M-004',
    name: 'Hauwa Ibrahim',
    relationship: 'Mother',
    occupation: 'Fashion Designer',
    stateOfOrigin: 'Kano',
    nationality: 'Nigerian',
    phone: '+234 811 345 6789',
    email: 'hauwa.ibrahim@email.com',
    workplace: 'Hauwa Fashion House',
    studentIds: ['STD004'],
    addedDate: '2024-09-10T00:00:00.000Z',
  },
  {
    id: 'PAR-F-005',
    name: 'Paul Eze',
    relationship: 'Father',
    occupation: 'Pharmacist',
    stateOfOrigin: 'Enugu',
    nationality: 'Nigerian',
    phone: '+234 812 456 7890',
    email: 'paul.eze@email.com',
    workplace: 'Eze Pharmacy Limited',
    residenceAddress: '56 Independence Layout, Enugu',
    studentIds: ['STD005'],
    addedDate: '2024-09-15T00:00:00.000Z',
  },
  {
    id: 'PAR-M-005',
    name: 'Joy Eze',
    relationship: 'Mother',
    occupation: 'Doctor',
    stateOfOrigin: 'Enugu',
    nationality: 'Nigerian',
    phone: '+234 813 567 8901',
    email: 'joy.eze@email.com',
    workplace: 'University of Nigeria Teaching Hospital',
    studentIds: ['STD005'],
    addedDate: '2024-09-15T00:00:00.000Z',
  },
];

export const ParentProvider = ({ children }: { children: ReactNode }) => {
  const [parents, setParents] = useState<Parent[]>(PLACEHOLDER_PARENTS);

  const addParent = (parent: Parent) => {
    setParents((prev) => [...prev, parent]);
  };

  const updateParent = (id: string, updatedParent: Parent) => {
    setParents((prev) =>
      prev.map((parent) => (parent.id === id ? updatedParent : parent))
    );
  };

  const getParentById = (id: string) => {
    return parents.find((parent) => parent.id === id);
  };

  const getParentsByStudentId = (studentId: string) => {
    return parents.filter((parent) => parent.studentIds.includes(studentId));
  };

  return (
    <ParentContext.Provider value={{ parents, addParent, updateParent, getParentById, getParentsByStudentId }}>
      {children}
    </ParentContext.Provider>
  );
};

export const useParent = () => {
  const context = useContext(ParentContext);
  if (context === undefined) {
    throw new Error('useParent must be used within a ParentProvider');
  }
  return context;
};
