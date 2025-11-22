import { BursarDashboardStats, FinancialSummary, FeeCollection, ExpenseRequest, BudgetAllocation } from '../types';

export const mockStats: BursarDashboardStats = {
  totalRevenue: 45800000,
  totalExpenses: 28500000,
  pendingPayments: 3200000,
  outstandingFees: 8900000
};

export const mockFinancialSummary: FinancialSummary[] = [
  { month: 'Sep 2024', revenue: 12500000, expenses: 5200000, profit: 7300000 },
  { month: 'Oct 2024', revenue: 8200000, expenses: 4800000, profit: 3400000 },
  { month: 'Nov 2024', revenue: 9800000, expenses: 6500000, profit: 3300000 },
  { month: 'Dec 2024', revenue: 7500000, expenses: 5200000, profit: 2300000 },
  { month: 'Jan 2025', revenue: 7800000, expenses: 6800000, profit: 1000000 }
];

export const mockFeeCollections: FeeCollection[] = [
  {
    id: 'fc1',
    className: 'JSS 1',
    totalStudents: 185,
    totalDue: 9250000,
    collected: 8100000,
    pending: 1150000,
    collectionRate: 87.6
  },
  {
    id: 'fc2',
    className: 'JSS 2',
    totalStudents: 192,
    totalDue: 9600000,
    collected: 8800000,
    pending: 800000,
    collectionRate: 91.7
  }
];

export const mockExpenseRequests: ExpenseRequest[] = [
  {
    id: 'er1',
    department: 'Science Department',
    description: 'Laboratory Equipment and Chemicals',
    amount: 850000,
    requestedBy: 'Dr. Ibrahim Musa',
    date: '2025-01-21',
    status: 'pending',
    priority: 'high'
  },
  {
    id: 'er2',
    department: 'IT Department',
    description: 'Computer Lab Upgrades',
    amount: 1200000,
    requestedBy: 'Mr. Adekunle',
    date: '2025-01-19',
    status: 'approved',
    priority: 'medium'
  }
];

export const mockBudgetAllocations: BudgetAllocation[] = [
  {
    id: 'ba1',
    department: 'Mathematics',
    allocated: 2500000,
    spent: 1800000,
    remaining: 700000,
    utilization: 72.0
  },
  {
    id: 'ba2',
    department: 'Sciences',
    allocated: 4200000,
    spent: 3100000,
    remaining: 1100000,
    utilization: 73.8
  }
];
