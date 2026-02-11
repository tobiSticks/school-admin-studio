export interface AccountantDashboardStats {
  todayTransactions: number;
  pendingReconciliation: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  totalAssets: number;
  totalLiabilities: number;
  netIncome: number;
  budgetUtilization: number;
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

export interface ChartOfAccount {
  id: string;
  code: string;
  name: string;
  type: 'asset' | 'liability' | 'equity' | 'revenue' | 'expense';
  parentId?: string;
  balance: number;
  isActive: boolean;
}

export interface JournalEntry {
  id: string;
  date: string;
  reference: string;
  description: string;
  lines: JournalLine[];
  status: 'draft' | 'posted' | 'reversed';
  createdBy: string;
  createdAt: string;
}

export interface JournalLine {
  accountId: string;
  accountName: string;
  accountCode: string;
  debit: number;
  credit: number;
  memo?: string;
}

export interface IncomeExpenseRecord {
  id: string;
  date: string;
  type: 'income' | 'expense';
  category: string;
  subcategory: string;
  description: string;
  amount: number;
  accountId: string;
  accountName: string;
  reference: string;
  status: 'approved' | 'pending' | 'rejected';
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  type: 'current' | 'savings' | 'fixed_deposit';
  balance: number;
  lastReconciled: string;
  status: 'active' | 'inactive';
}

export interface CashbookEntry {
  id: string;
  date: string;
  description: string;
  reference: string;
  debit: number;
  credit: number;
  balance: number;
  bankAccountId: string;
  category: string;
}

export interface BudgetItem {
  id: string;
  department: string;
  category: string;
  session: string;
  allocatedAmount: number;
  spentAmount: number;
  remainingAmount: number;
  percentUsed: number;
  status: 'on_track' | 'warning' | 'over_budget';
}

export interface PayrollSummary {
  id: string;
  month: string;
  department: string;
  totalStaff: number;
  grossSalary: number;
  deductions: number;
  netSalary: number;
  status: 'paid' | 'pending' | 'processing';
  paymentDate?: string;
}

export interface FixedAsset {
  id: string;
  name: string;
  category: string;
  acquisitionDate: string;
  acquisitionCost: number;
  currentValue: number;
  depreciationRate: number;
  accumulatedDepreciation: number;
  location: string;
  status: 'active' | 'disposed' | 'written_off';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  module: string;
  details: string;
  ipAddress: string;
}

export interface TrialBalanceRow {
  accountCode: string;
  accountName: string;
  debit: number;
  credit: number;
}

export interface AccountantPortalContextType {
  stats: AccountantDashboardStats;
  transactions: Transaction[];
  payments: PaymentRecord[];
  reconciliations: Reconciliation[];
  chartOfAccounts: ChartOfAccount[];
  journalEntries: JournalEntry[];
  incomeExpenses: IncomeExpenseRecord[];
  bankAccounts: BankAccount[];
  cashbook: CashbookEntry[];
  budgets: BudgetItem[];
  payrollSummaries: PayrollSummary[];
  fixedAssets: FixedAsset[];
  auditLog: AuditLogEntry[];
  trialBalance: TrialBalanceRow[];
  refreshData: () => void;
}
