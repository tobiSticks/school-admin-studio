export interface BursarDashboardStats {
  totalRevenue: number;
  totalExpenses: number;
  pendingPayments: number;
  outstandingFees: number;
}

export interface FinancialSummary {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

export interface FeeCollection {
  id: string;
  className: string;
  totalStudents: number;
  totalDue: number;
  collected: number;
  pending: number;
  collectionRate: number;
}

export interface ExpenseRequest {
  id: string;
  department: string;
  description: string;
  amount: number;
  requestedBy: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  priority: 'high' | 'medium' | 'low';
}

export interface BudgetAllocation {
  id: string;
  department: string;
  allocated: number;
  spent: number;
  remaining: number;
  utilization: number;
}

export interface BursarPortalContextType {
  stats: BursarDashboardStats;
  financialSummary: FinancialSummary[];
  feeCollections: FeeCollection[];
  expenseRequests: ExpenseRequest[];
  budgetAllocations: BudgetAllocation[];
  refreshData: () => void;
}
