export interface AccountantDashboardStats {
  todayTransactions: number;
  pendingReconciliation: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
}

export interface Transaction {
  id: string;
  date: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
  paymentMethod: string;
  status: 'completed' | 'pending' | 'failed';
  reference: string;
}

export interface PaymentRecord {
  id: string;
  studentName: string;
  admissionNo: string;
  class: string;
  amount: number;
  paymentType: string;
  date: string;
  receiptNo: string;
}

export interface Reconciliation {
  id: string;
  accountName: string;
  expectedBalance: number;
  actualBalance: number;
  difference: number;
  lastReconciled: string;
  status: 'matched' | 'discrepancy';
}

export interface AccountantPortalContextType {
  stats: AccountantDashboardStats;
  transactions: Transaction[];
  payments: PaymentRecord[];
  reconciliations: Reconciliation[];
  refreshData: () => void;
}
