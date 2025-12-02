// Mock data for parent wallets - admin view
export interface ParentWallet {
  id: string;
  parentId: string;
  parentName: string;
  email: string;
  phone: string;
  balance: {
    available: number;
    pending: number;
    locked: number;
    total: number;
  };
  childrenCount: number;
  children: string[];
  lastActivity: Date;
  status: 'active' | 'suspended' | 'inactive';
  createdAt: Date;
}

export interface AdminFundingLog {
  id: string;
  parentWalletId: string;
  parentName: string;
  amount: number;
  reason: string;
  addedBy: string;
  addedByName: string;
  reference: string;
  createdAt: Date;
}

export const mockParentWallets: ParentWallet[] = [
  {
    id: 'wallet-001',
    parentId: 'parent-001',
    parentName: 'Emmanuel Okonkwo',
    email: 'emmanuel.okonkwo@email.com',
    phone: '08012345678',
    balance: {
      available: 485000,
      pending: 25000,
      locked: 150000,
      total: 660000,
    },
    childrenCount: 3,
    children: ['Adaeze Okonkwo', 'Chinedu Okonkwo', 'Ngozi Okonkwo'],
    lastActivity: new Date('2024-11-27'),
    status: 'active',
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'wallet-002',
    parentId: 'parent-002',
    parentName: 'Amina Ibrahim',
    email: 'amina.ibrahim@email.com',
    phone: '08098765432',
    balance: {
      available: 125000,
      pending: 0,
      locked: 50000,
      total: 175000,
    },
    childrenCount: 2,
    children: ['Fatima Ibrahim', 'Mohammed Ibrahim'],
    lastActivity: new Date('2024-11-26'),
    status: 'active',
    createdAt: new Date('2024-02-20'),
  },
  {
    id: 'wallet-003',
    parentId: 'parent-003',
    parentName: 'Oluwaseun Adeyemi',
    email: 'oluwaseun.adeyemi@email.com',
    phone: '08055551234',
    balance: {
      available: 350000,
      pending: 10000,
      locked: 100000,
      total: 460000,
    },
    childrenCount: 1,
    children: ['Olumide Adeyemi'],
    lastActivity: new Date('2024-11-25'),
    status: 'active',
    createdAt: new Date('2024-03-10'),
  },
  {
    id: 'wallet-004',
    parentId: 'parent-004',
    parentName: 'Grace Eze',
    email: 'grace.eze@email.com',
    phone: '08033334444',
    balance: {
      available: 0,
      pending: 0,
      locked: 0,
      total: 0,
    },
    childrenCount: 2,
    children: ['David Eze', 'Esther Eze'],
    lastActivity: new Date('2024-10-15'),
    status: 'inactive',
    createdAt: new Date('2024-04-05'),
  },
  {
    id: 'wallet-005',
    parentId: 'parent-005',
    parentName: 'Chukwuemeka Nwosu',
    email: 'chukwuemeka.nwosu@email.com',
    phone: '08077778888',
    balance: {
      available: 750000,
      pending: 50000,
      locked: 200000,
      total: 1000000,
    },
    childrenCount: 4,
    children: ['Chidera Nwosu', 'Chisom Nwosu', 'Chinaza Nwosu', 'Chidi Nwosu'],
    lastActivity: new Date('2024-11-28'),
    status: 'active',
    createdAt: new Date('2024-01-08'),
  },
];

export const mockAdminFundingLogs: AdminFundingLog[] = [
  {
    id: 'log-001',
    parentWalletId: 'wallet-002',
    parentName: 'Amina Ibrahim',
    amount: 50000,
    reason: 'Scholarship credit - Academic excellence',
    addedBy: 'staff-001',
    addedByName: 'Mr. Johnson (Bursar)',
    reference: 'ADM-2024112701',
    createdAt: new Date('2024-11-27'),
  },
  {
    id: 'log-002',
    parentWalletId: 'wallet-003',
    parentName: 'Oluwaseun Adeyemi',
    amount: 25000,
    reason: 'Fee adjustment - Discount applied',
    addedBy: 'staff-002',
    addedByName: 'Mrs. Adebayo (Accountant)',
    reference: 'ADM-2024112501',
    createdAt: new Date('2024-11-25'),
  },
];
