// ==================== Dashboard ====================
export interface BursarDashboardStats {
  totalRevenue: number;
  totalExpenses: number;
  pendingPayments: number;
  outstandingFees: number;
  totalStudents: number;
  collectionRate: number;
}

export interface FinancialSummary {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

// ==================== Student Billing ====================
export interface FeeStructure {
  id: string;
  name: string;
  description: string;
  amount: number;
  category: 'tuition' | 'levy' | 'fine' | 'miscellaneous';
  appliesTo: 'all' | 'class' | 'individual';
  targetClasses?: string[];
  targetStudentIds?: string[];
  allowInstallments: boolean;
  maxInstallments: number;
  dueDate: string;
  academicSession: string;
  term: string;
  isActive: boolean;
  createdAt: string;
}

export interface StudentBilling {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  feeStructureId: string;
  feeName: string;
  totalAmount: number;
  amountPaid: number;
  balance: number;
  dueDate: string;
  status: 'paid' | 'partial' | 'unpaid' | 'overdue';
  installmentPlan?: InstallmentPlan;
}

export interface InstallmentPlan {
  totalInstallments: number;
  installments: Installment[];
}

export interface Installment {
  number: number;
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
  paidDate?: string;
}

// ==================== Invoices & Receipts ====================
export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  className: string;
  items: InvoiceItem[];
  subtotal: number;
  discount: number;
  total: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  issuedDate: string;
  dueDate: string;
  paidDate?: string;
}

export interface InvoiceItem {
  description: string;
  amount: number;
  quantity: number;
  total: number;
}

export interface Receipt {
  id: string;
  receiptNumber: string;
  invoiceId: string;
  studentId: string;
  studentName: string;
  className: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  issuedBy: string;
  items: InvoiceItem[];
}

// ==================== Payments ====================
export type PaymentMethod = 'cash' | 'bank_transfer' | 'card' | 'online' | 'cheque' | 'pos';

export interface Payment {
  id: string;
  receiptNumber: string;
  studentId: string;
  studentName: string;
  className: string;
  amount: number;
  paymentMethod: PaymentMethod;
  reference: string;
  date: string;
  recordedBy: string;
  feeName: string;
  isPartial: boolean;
  balanceAfter: number;
  status: 'confirmed' | 'pending' | 'reversed';
}

// ==================== Student Ledger ====================
export interface LedgerEntry {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  date: string;
  description: string;
  type: 'debit' | 'credit';
  amount: number;
  balance: number;
  reference: string;
  category: string;
}

// ==================== Fee Collection ====================
export interface FeeCollection {
  id: string;
  className: string;
  totalStudents: number;
  totalDue: number;
  collected: number;
  pending: number;
  collectionRate: number;
}

// ==================== Expense Requests ====================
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

// ==================== Budget ====================
export interface BudgetAllocation {
  id: string;
  department: string;
  allocated: number;
  spent: number;
  remaining: number;
  utilization: number;
}

// ==================== Discounts & Scholarships ====================
export interface Discount {
  id: string;
  studentId: string;
  studentName: string;
  className: string;
  type: 'scholarship' | 'waiver' | 'staff_discount' | 'sibling_discount';
  description: string;
  percentage?: number;
  fixedAmount?: number;
  appliedTo: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  requestedBy: string;
  requestDate: string;
  approvalDate?: string;
}

// ==================== Audit Trail ====================
export interface AuditEntry {
  id: string;
  action: 'payment_recorded' | 'invoice_created' | 'fee_created' | 'discount_applied' | 'refund_processed' | 'expense_approved' | 'expense_rejected' | 'settings_changed';
  description: string;
  performedBy: string;
  performedByRole: string;
  timestamp: string;
  details: string;
  ipAddress?: string;
}

// ==================== Context ====================
export interface BursarPortalContextType {
  stats: BursarDashboardStats;
  financialSummary: FinancialSummary[];
  feeCollections: FeeCollection[];
  expenseRequests: ExpenseRequest[];
  budgetAllocations: BudgetAllocation[];
  feeStructures: FeeStructure[];
  studentBillings: StudentBilling[];
  invoices: Invoice[];
  receipts: Receipt[];
  payments: Payment[];
  ledgerEntries: LedgerEntry[];
  discounts: Discount[];
  auditTrail: AuditEntry[];
  refreshData: () => void;
}
