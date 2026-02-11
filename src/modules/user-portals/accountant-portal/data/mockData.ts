import {
  AccountantDashboardStats, Transaction, PaymentRecord, Reconciliation,
  ChartOfAccount, JournalEntry, IncomeExpenseRecord, BankAccount,
  CashbookEntry, BudgetItem, PayrollSummary, FixedAsset, AuditLogEntry, TrialBalanceRow
} from '../types';

export const mockStats: AccountantDashboardStats = {
  todayTransactions: 28,
  pendingReconciliation: 5,
  monthlyRevenue: 7800000,
  monthlyExpenses: 6800000,
  totalAssets: 45000000,
  totalLiabilities: 12000000,
  netIncome: 1000000,
  budgetUtilization: 72
};

export const mockTransactions: Transaction[] = [
  {
    id: 'txn1', date: '2025-01-24', type: 'income', category: 'School Fees',
    description: 'Term fees payment - JSS 1A', amount: 250000,
    paymentMethod: 'Bank Transfer', status: 'completed', reference: 'TXN240124001'
  },
  {
    id: 'txn2', date: '2025-01-24', type: 'expense', category: 'Utilities',
    description: 'Electricity bill - January', amount: 180000,
    paymentMethod: 'Cheque', status: 'completed', reference: 'TXN240124002'
  },
  {
    id: 'txn3', date: '2025-01-23', type: 'income', category: 'Registration',
    description: 'New student registration fees', amount: 75000,
    paymentMethod: 'Cash', status: 'completed', reference: 'TXN240123003'
  },
  {
    id: 'txn4', date: '2025-01-23', type: 'expense', category: 'Salaries',
    description: 'January staff salary advance', amount: 500000,
    paymentMethod: 'Bank Transfer', status: 'pending', reference: 'TXN240123004'
  }
];

export const mockPayments: PaymentRecord[] = [
  {
    id: 'pay1', studentName: 'Adebayo Oluwaseun', admissionNo: 'JSS1/2024/001',
    class: 'JSS 1A', amount: 50000, paymentType: 'Term Fees',
    date: '2025-01-24', receiptNo: 'RCP/2025/001'
  },
  {
    id: 'pay2', studentName: 'Ibrahim Mohammed', admissionNo: 'JSS1/2024/003',
    class: 'JSS 1A', amount: 50000, paymentType: 'Term Fees',
    date: '2025-01-23', receiptNo: 'RCP/2025/002'
  }
];

export const mockReconciliations: Reconciliation[] = [
  {
    id: 'rec1', accountName: 'Main Operating Account', expectedBalance: 12500000,
    actualBalance: 12500000, difference: 0, lastReconciled: '2025-01-24', status: 'matched'
  },
  {
    id: 'rec2', accountName: 'Petty Cash', expectedBalance: 250000,
    actualBalance: 248500, difference: 1500, lastReconciled: '2025-01-23', status: 'discrepancy'
  }
];

export const mockChartOfAccounts: ChartOfAccount[] = [
  { id: 'coa1', code: '1000', name: 'Cash & Cash Equivalents', type: 'asset', balance: 3500000, isActive: true },
  { id: 'coa2', code: '1100', name: 'Accounts Receivable', type: 'asset', balance: 1200000, isActive: true },
  { id: 'coa3', code: '1200', name: 'Fixed Assets', type: 'asset', balance: 40300000, isActive: true },
  { id: 'coa4', code: '2000', name: 'Accounts Payable', type: 'liability', balance: 800000, isActive: true },
  { id: 'coa5', code: '2100', name: 'Loans Payable', type: 'liability', balance: 5000000, isActive: true },
  { id: 'coa6', code: '2200', name: 'Accrued Expenses', type: 'liability', balance: 6200000, isActive: true },
  { id: 'coa7', code: '3000', name: 'Owner Equity', type: 'equity', balance: 33000000, isActive: true },
  { id: 'coa8', code: '4000', name: 'Tuition Revenue', type: 'revenue', balance: 7800000, isActive: true },
  { id: 'coa9', code: '4100', name: 'Registration Fees', type: 'revenue', balance: 450000, isActive: true },
  { id: 'coa10', code: '5000', name: 'Salaries & Wages', type: 'expense', balance: 4500000, isActive: true },
  { id: 'coa11', code: '5100', name: 'Utilities', type: 'expense', balance: 800000, isActive: true },
  { id: 'coa12', code: '5200', name: 'Supplies & Materials', type: 'expense', balance: 350000, isActive: true },
  { id: 'coa13', code: '5300', name: 'Maintenance & Repairs', type: 'expense', balance: 600000, isActive: true },
  { id: 'coa14', code: '5400', name: 'Transport', type: 'expense', balance: 550000, isActive: true },
];

export const mockJournalEntries: JournalEntry[] = [
  {
    id: 'je1', date: '2025-01-24', reference: 'JE-2025-001',
    description: 'Record January school fees collection',
    status: 'posted', createdBy: 'Accountant', createdAt: '2025-01-24T10:00:00Z',
    lines: [
      { accountId: 'coa1', accountName: 'Cash & Cash Equivalents', accountCode: '1000', debit: 250000, credit: 0 },
      { accountId: 'coa8', accountName: 'Tuition Revenue', accountCode: '4000', debit: 0, credit: 250000 },
    ]
  },
  {
    id: 'je2', date: '2025-01-24', reference: 'JE-2025-002',
    description: 'Record electricity bill payment',
    status: 'posted', createdBy: 'Accountant', createdAt: '2025-01-24T11:30:00Z',
    lines: [
      { accountId: 'coa11', accountName: 'Utilities', accountCode: '5100', debit: 180000, credit: 0 },
      { accountId: 'coa1', accountName: 'Cash & Cash Equivalents', accountCode: '1000', debit: 0, credit: 180000 },
    ]
  },
  {
    id: 'je3', date: '2025-01-23', reference: 'JE-2025-003',
    description: 'Salary advance for staff', status: 'draft', createdBy: 'Accountant', createdAt: '2025-01-23T09:00:00Z',
    lines: [
      { accountId: 'coa10', accountName: 'Salaries & Wages', accountCode: '5000', debit: 500000, credit: 0 },
      { accountId: 'coa1', accountName: 'Cash & Cash Equivalents', accountCode: '1000', debit: 0, credit: 500000 },
    ]
  }
];

export const mockIncomeExpenses: IncomeExpenseRecord[] = [
  { id: 'ie1', date: '2025-01-24', type: 'income', category: 'Tuition', subcategory: 'Term Fees', description: 'JSS 1A Term fees', amount: 250000, accountId: 'coa8', accountName: 'Tuition Revenue', reference: 'IE-001', status: 'approved' },
  { id: 'ie2', date: '2025-01-24', type: 'expense', category: 'Utilities', subcategory: 'Electricity', description: 'NEPA bill January', amount: 180000, accountId: 'coa11', accountName: 'Utilities', reference: 'IE-002', status: 'approved' },
  { id: 'ie3', date: '2025-01-23', type: 'income', category: 'Registration', subcategory: 'New Students', description: 'New intake registration', amount: 75000, accountId: 'coa9', accountName: 'Registration Fees', reference: 'IE-003', status: 'approved' },
  { id: 'ie4', date: '2025-01-23', type: 'expense', category: 'Salaries', subcategory: 'Teaching Staff', description: 'Salary advance', amount: 500000, accountId: 'coa10', accountName: 'Salaries & Wages', reference: 'IE-004', status: 'pending' },
  { id: 'ie5', date: '2025-01-22', type: 'expense', category: 'Supplies', subcategory: 'Stationery', description: 'Office supplies purchase', amount: 45000, accountId: 'coa12', accountName: 'Supplies & Materials', reference: 'IE-005', status: 'approved' },
];

export const mockBankAccounts: BankAccount[] = [
  { id: 'ba1', bankName: 'First Bank', accountNumber: '301XXXXXXX', accountName: 'School Operating Account', type: 'current', balance: 2800000, lastReconciled: '2025-01-24', status: 'active' },
  { id: 'ba2', bankName: 'GTBank', accountNumber: '012XXXXXXX', accountName: 'School Savings', type: 'savings', balance: 5200000, lastReconciled: '2025-01-20', status: 'active' },
  { id: 'ba3', bankName: 'UBA', accountNumber: '204XXXXXXX', accountName: 'Fixed Deposit', type: 'fixed_deposit', balance: 10000000, lastReconciled: '2025-01-15', status: 'active' },
];

export const mockCashbook: CashbookEntry[] = [
  { id: 'cb1', date: '2025-01-24', description: 'School fees received', reference: 'CB-001', debit: 250000, credit: 0, balance: 3050000, bankAccountId: 'ba1', category: 'Income' },
  { id: 'cb2', date: '2025-01-24', description: 'Electricity bill payment', reference: 'CB-002', debit: 0, credit: 180000, balance: 2870000, bankAccountId: 'ba1', category: 'Expense' },
  { id: 'cb3', date: '2025-01-23', description: 'Registration fees', reference: 'CB-003', debit: 75000, credit: 0, balance: 2945000, bankAccountId: 'ba1', category: 'Income' },
  { id: 'cb4', date: '2025-01-23', description: 'Stationery purchase', reference: 'CB-004', debit: 0, credit: 45000, balance: 2900000, bankAccountId: 'ba1', category: 'Expense' },
  { id: 'cb5', date: '2025-01-22', description: 'Transfer from savings', reference: 'CB-005', debit: 500000, credit: 0, balance: 3400000, bankAccountId: 'ba1', category: 'Transfer' },
];

export const mockBudgets: BudgetItem[] = [
  { id: 'bg1', department: 'Administration', category: 'General Admin', session: '2024/2025', allocatedAmount: 2000000, spentAmount: 1400000, remainingAmount: 600000, percentUsed: 70, status: 'on_track' },
  { id: 'bg2', department: 'Academics', category: 'Teaching Materials', session: '2024/2025', allocatedAmount: 1500000, spentAmount: 1350000, remainingAmount: 150000, percentUsed: 90, status: 'warning' },
  { id: 'bg3', department: 'Maintenance', category: 'Repairs', session: '2024/2025', allocatedAmount: 800000, spentAmount: 850000, remainingAmount: -50000, percentUsed: 106, status: 'over_budget' },
  { id: 'bg4', department: 'ICT', category: 'Technology', session: '2024/2025', allocatedAmount: 1200000, spentAmount: 600000, remainingAmount: 600000, percentUsed: 50, status: 'on_track' },
  { id: 'bg5', department: 'Sports', category: 'Equipment', session: '2024/2025', allocatedAmount: 500000, spentAmount: 200000, remainingAmount: 300000, percentUsed: 40, status: 'on_track' },
];

export const mockPayrollSummaries: PayrollSummary[] = [
  { id: 'pr1', month: 'January 2025', department: 'Teaching Staff', totalStaff: 35, grossSalary: 3500000, deductions: 525000, netSalary: 2975000, status: 'paid', paymentDate: '2025-01-25' },
  { id: 'pr2', month: 'January 2025', department: 'Admin Staff', totalStaff: 12, grossSalary: 960000, deductions: 144000, netSalary: 816000, status: 'paid', paymentDate: '2025-01-25' },
  { id: 'pr3', month: 'January 2025', department: 'Support Staff', totalStaff: 8, grossSalary: 400000, deductions: 40000, netSalary: 360000, status: 'pending' },
  { id: 'pr4', month: 'December 2024', department: 'Teaching Staff', totalStaff: 35, grossSalary: 3500000, deductions: 525000, netSalary: 2975000, status: 'paid', paymentDate: '2024-12-20' },
];

export const mockFixedAssets: FixedAsset[] = [
  { id: 'fa1', name: 'School Bus (Toyota Coaster)', category: 'Vehicles', acquisitionDate: '2022-03-15', acquisitionCost: 15000000, currentValue: 12000000, depreciationRate: 10, accumulatedDepreciation: 3000000, location: 'Transport Yard', status: 'active' },
  { id: 'fa2', name: 'Computer Lab Equipment', category: 'IT Equipment', acquisitionDate: '2023-09-01', acquisitionCost: 5000000, currentValue: 3750000, depreciationRate: 25, accumulatedDepreciation: 1250000, location: 'ICT Lab', status: 'active' },
  { id: 'fa3', name: 'Generator (100KVA)', category: 'Plant & Machinery', acquisitionDate: '2021-06-10', acquisitionCost: 8000000, currentValue: 5600000, depreciationRate: 10, accumulatedDepreciation: 2400000, location: 'Generator House', status: 'active' },
  { id: 'fa4', name: 'Library Books & Shelving', category: 'Furniture', acquisitionDate: '2023-01-20', acquisitionCost: 2000000, currentValue: 1700000, depreciationRate: 15, accumulatedDepreciation: 300000, location: 'Library', status: 'active' },
  { id: 'fa5', name: 'Old Projector', category: 'IT Equipment', acquisitionDate: '2019-02-15', acquisitionCost: 350000, currentValue: 0, depreciationRate: 25, accumulatedDepreciation: 350000, location: 'Disposed', status: 'written_off' },
];

export const mockAuditLog: AuditLogEntry[] = [
  { id: 'al1', timestamp: '2025-01-24T14:30:00Z', user: 'Mr. Adebayo (Accountant)', action: 'Created Journal Entry', module: 'General Ledger', details: 'JE-2025-001: School fees collection - ₦250,000', ipAddress: '192.168.1.10' },
  { id: 'al2', timestamp: '2025-01-24T11:30:00Z', user: 'Mr. Adebayo (Accountant)', action: 'Posted Journal Entry', module: 'General Ledger', details: 'JE-2025-002: Electricity bill - ₦180,000', ipAddress: '192.168.1.10' },
  { id: 'al3', timestamp: '2025-01-23T16:00:00Z', user: 'Mrs. Okafor (Bursar)', action: 'Approved Expense', module: 'Income & Expense', details: 'Stationery purchase approved - ₦45,000', ipAddress: '192.168.1.15' },
  { id: 'al4', timestamp: '2025-01-23T10:00:00Z', user: 'Mr. Adebayo (Accountant)', action: 'Bank Reconciliation', module: 'Bank & Cash', details: 'Main Operating Account reconciled', ipAddress: '192.168.1.10' },
  { id: 'al5', timestamp: '2025-01-22T09:00:00Z', user: 'Admin', action: 'Budget Update', module: 'Budget Management', details: 'ICT department budget revised', ipAddress: '192.168.1.5' },
];

export const mockTrialBalance: TrialBalanceRow[] = [
  { accountCode: '1000', accountName: 'Cash & Cash Equivalents', debit: 3500000, credit: 0 },
  { accountCode: '1100', accountName: 'Accounts Receivable', debit: 1200000, credit: 0 },
  { accountCode: '1200', accountName: 'Fixed Assets', debit: 40300000, credit: 0 },
  { accountCode: '2000', accountName: 'Accounts Payable', debit: 0, credit: 800000 },
  { accountCode: '2100', accountName: 'Loans Payable', debit: 0, credit: 5000000 },
  { accountCode: '2200', accountName: 'Accrued Expenses', debit: 0, credit: 6200000 },
  { accountCode: '3000', accountName: 'Owner Equity', debit: 0, credit: 33000000 },
  { accountCode: '4000', accountName: 'Tuition Revenue', debit: 0, credit: 7800000 },
  { accountCode: '4100', accountName: 'Registration Fees', debit: 0, credit: 450000 },
  { accountCode: '5000', accountName: 'Salaries & Wages', debit: 4500000, credit: 0 },
  { accountCode: '5100', accountName: 'Utilities', debit: 800000, credit: 0 },
  { accountCode: '5200', accountName: 'Supplies & Materials', debit: 350000, credit: 0 },
  { accountCode: '5300', accountName: 'Maintenance & Repairs', debit: 600000, credit: 0 },
  { accountCode: '5400', accountName: 'Transport', debit: 550000, credit: 0 },
];
