import { AccountantDashboardStats, Transaction, PaymentRecord, Reconciliation } from '../types';

export const mockStats: AccountantDashboardStats = {
  todayTransactions: 28,
  pendingReconciliation: 5,
  monthlyRevenue: 7800000,
  monthlyExpenses: 6800000
};

export const mockTransactions: Transaction[] = [
  {
    id: 'txn1',
    date: '2025-01-24',
    type: 'income',
    category: 'School Fees',
    description: 'Term fees payment - JSS 1A',
    amount: 250000,
    paymentMethod: 'Bank Transfer',
    status: 'completed',
    reference: 'TXN240124001'
  },
  {
    id: 'txn2',
    date: '2025-01-24',
    type: 'expense',
    category: 'Utilities',
    description: 'Electricity bill - January',
    amount: 180000,
    paymentMethod: 'Cheque',
    status: 'completed',
    reference: 'TXN240124002'
  }
];

export const mockPayments: PaymentRecord[] = [
  {
    id: 'pay1',
    studentName: 'Adebayo Oluwaseun',
    admissionNo: 'JSS1/2024/001',
    class: 'JSS 1A',
    amount: 50000,
    paymentType: 'Term Fees',
    date: '2025-01-24',
    receiptNo: 'RCP/2025/001'
  },
  {
    id: 'pay2',
    studentName: 'Ibrahim Mohammed',
    admissionNo: 'JSS1/2024/003',
    class: 'JSS 1A',
    amount: 50000,
    paymentType: 'Term Fees',
    date: '2025-01-23',
    receiptNo: 'RCP/2025/002'
  }
];

export const mockReconciliations: Reconciliation[] = [
  {
    id: 'rec1',
    accountName: 'Main Operating Account',
    expectedBalance: 12500000,
    actualBalance: 12500000,
    difference: 0,
    lastReconciled: '2025-01-24',
    status: 'matched'
  },
  {
    id: 'rec2',
    accountName: 'Petty Cash',
    expectedBalance: 250000,
    actualBalance: 248500,
    difference: 1500,
    lastReconciled: '2025-01-23',
    status: 'discrepancy'
  }
];
