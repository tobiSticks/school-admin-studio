import {
  BursarDashboardStats, FinancialSummary, FeeCollection, ExpenseRequest,
  BudgetAllocation, FeeStructure, StudentBilling, Invoice, Receipt,
  Payment, LedgerEntry, Discount, AuditEntry
} from '../types';

export const mockStats: BursarDashboardStats = {
  totalRevenue: 45800000,
  totalExpenses: 28500000,
  pendingPayments: 3200000,
  outstandingFees: 8900000,
  totalStudents: 1240,
  collectionRate: 82.4
};

export const mockFinancialSummary: FinancialSummary[] = [
  { month: 'Sep 2024', revenue: 12500000, expenses: 5200000, profit: 7300000 },
  { month: 'Oct 2024', revenue: 8200000, expenses: 4800000, profit: 3400000 },
  { month: 'Nov 2024', revenue: 9800000, expenses: 6500000, profit: 3300000 },
  { month: 'Dec 2024', revenue: 7500000, expenses: 5200000, profit: 2300000 },
  { month: 'Jan 2025', revenue: 7800000, expenses: 6800000, profit: 1000000 }
];

export const mockFeeCollections: FeeCollection[] = [
  { id: 'fc1', className: 'JSS 1', totalStudents: 185, totalDue: 9250000, collected: 8100000, pending: 1150000, collectionRate: 87.6 },
  { id: 'fc2', className: 'JSS 2', totalStudents: 192, totalDue: 9600000, collected: 8800000, pending: 800000, collectionRate: 91.7 },
  { id: 'fc3', className: 'JSS 3', totalStudents: 178, totalDue: 8900000, collected: 7200000, pending: 1700000, collectionRate: 80.9 },
  { id: 'fc4', className: 'SS 1', totalStudents: 165, totalDue: 9900000, collected: 8500000, pending: 1400000, collectionRate: 85.9 },
  { id: 'fc5', className: 'SS 2', totalStudents: 158, totalDue: 9480000, collected: 8900000, pending: 580000, collectionRate: 93.9 },
  { id: 'fc6', className: 'SS 3', totalStudents: 162, totalDue: 9720000, collected: 9100000, pending: 620000, collectionRate: 93.6 },
];

export const mockExpenseRequests: ExpenseRequest[] = [
  { id: 'er1', department: 'Science Department', description: 'Laboratory Equipment and Chemicals', amount: 850000, requestedBy: 'Dr. Ibrahim Musa', date: '2025-01-21', status: 'pending', priority: 'high' },
  { id: 'er2', department: 'IT Department', description: 'Computer Lab Upgrades', amount: 1200000, requestedBy: 'Mr. Adekunle', date: '2025-01-19', status: 'approved', priority: 'medium' },
  { id: 'er3', department: 'Sports', description: 'Inter-school Sports Equipment', amount: 450000, requestedBy: 'Coach Adeyemi', date: '2025-01-18', status: 'pending', priority: 'low' },
  { id: 'er4', department: 'Library', description: 'New Textbooks & Reference Materials', amount: 680000, requestedBy: 'Mrs. Okafor', date: '2025-01-15', status: 'rejected', priority: 'medium' },
];

export const mockBudgetAllocations: BudgetAllocation[] = [
  { id: 'ba1', department: 'Mathematics', allocated: 2500000, spent: 1800000, remaining: 700000, utilization: 72.0 },
  { id: 'ba2', department: 'Sciences', allocated: 4200000, spent: 3100000, remaining: 1100000, utilization: 73.8 },
  { id: 'ba3', department: 'Languages', allocated: 1800000, spent: 1200000, remaining: 600000, utilization: 66.7 },
  { id: 'ba4', department: 'IT/Technology', allocated: 3500000, spent: 2900000, remaining: 600000, utilization: 82.9 },
  { id: 'ba5', department: 'Administration', allocated: 5000000, spent: 4200000, remaining: 800000, utilization: 84.0 },
];

export const mockFeeStructures: FeeStructure[] = [
  { id: 'fs1', name: 'School Fees - JSS', description: 'Tuition fees for Junior Secondary School', amount: 50000, category: 'tuition', appliesTo: 'class', targetClasses: ['JSS 1', 'JSS 2', 'JSS 3'], allowInstallments: true, maxInstallments: 3, dueDate: '2025-02-28', academicSession: '2024/2025', term: '2nd Term', isActive: true, createdAt: '2025-01-01' },
  { id: 'fs2', name: 'School Fees - SS', description: 'Tuition fees for Senior Secondary School', amount: 65000, category: 'tuition', appliesTo: 'class', targetClasses: ['SS 1', 'SS 2', 'SS 3'], allowInstallments: true, maxInstallments: 3, dueDate: '2025-02-28', academicSession: '2024/2025', term: '2nd Term', isActive: true, createdAt: '2025-01-01' },
  { id: 'fs3', name: 'Development Levy', description: 'School development & infrastructure levy', amount: 15000, category: 'levy', appliesTo: 'all', allowInstallments: false, maxInstallments: 1, dueDate: '2025-03-15', academicSession: '2024/2025', term: '2nd Term', isActive: true, createdAt: '2025-01-01' },
  { id: 'fs4', name: 'Lab Fee', description: 'Science laboratory usage fee', amount: 10000, category: 'levy', appliesTo: 'class', targetClasses: ['SS 1', 'SS 2', 'SS 3'], allowInstallments: false, maxInstallments: 1, dueDate: '2025-02-28', academicSession: '2024/2025', term: '2nd Term', isActive: true, createdAt: '2025-01-01' },
  { id: 'fs5', name: 'Late Registration Fine', description: 'Fine for late registration', amount: 5000, category: 'fine', appliesTo: 'individual', allowInstallments: false, maxInstallments: 1, dueDate: '2025-02-15', academicSession: '2024/2025', term: '2nd Term', isActive: true, createdAt: '2025-01-05' },
];

export const mockStudentBillings: StudentBilling[] = [
  { id: 'sb1', studentId: 's001', studentName: 'Adebayo Oluwaseun', className: 'JSS 1A', feeStructureId: 'fs1', feeName: 'School Fees - JSS', totalAmount: 50000, amountPaid: 50000, balance: 0, dueDate: '2025-02-28', status: 'paid' },
  { id: 'sb2', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', feeStructureId: 'fs2', feeName: 'School Fees - SS', totalAmount: 65000, amountPaid: 40000, balance: 25000, dueDate: '2025-02-28', status: 'partial', installmentPlan: { totalInstallments: 3, installments: [{ number: 1, amount: 22000, dueDate: '2025-01-30', status: 'paid', paidDate: '2025-01-28' }, { number: 2, amount: 22000, dueDate: '2025-02-15', status: 'paid', paidDate: '2025-02-10' }, { number: 3, amount: 21000, dueDate: '2025-02-28', status: 'pending' }] } },
  { id: 'sb3', studentId: 's003', studentName: 'Mohammed Abdullahi', className: 'JSS 3C', feeStructureId: 'fs1', feeName: 'School Fees - JSS', totalAmount: 50000, amountPaid: 0, balance: 50000, dueDate: '2025-02-28', status: 'unpaid' },
  { id: 'sb4', studentId: 's004', studentName: 'Blessing Eze', className: 'SS 1A', feeStructureId: 'fs2', feeName: 'School Fees - SS', totalAmount: 65000, amountPaid: 0, balance: 65000, dueDate: '2025-01-15', status: 'overdue' },
  { id: 'sb5', studentId: 's005', studentName: 'Yusuf Bello', className: 'SS 3A', feeStructureId: 'fs2', feeName: 'School Fees - SS', totalAmount: 65000, amountPaid: 65000, balance: 0, dueDate: '2025-02-28', status: 'paid' },
  { id: 'sb6', studentId: 's006', studentName: 'Fatima Abubakar', className: 'JSS 2B', feeStructureId: 'fs1', feeName: 'School Fees - JSS', totalAmount: 50000, amountPaid: 30000, balance: 20000, dueDate: '2025-02-28', status: 'partial' },
];

export const mockInvoices: Invoice[] = [
  { id: 'inv1', invoiceNumber: 'INV-2025-001', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', items: [{ description: 'School Fees - SS', amount: 65000, quantity: 1, total: 65000 }, { description: 'Development Levy', amount: 15000, quantity: 1, total: 15000 }, { description: 'Lab Fee', amount: 10000, quantity: 1, total: 10000 }], subtotal: 90000, discount: 0, total: 90000, status: 'sent', issuedDate: '2025-01-05', dueDate: '2025-02-28' },
  { id: 'inv2', invoiceNumber: 'INV-2025-002', studentId: 's004', studentName: 'Blessing Eze', className: 'SS 1A', items: [{ description: 'School Fees - SS', amount: 65000, quantity: 1, total: 65000 }], subtotal: 65000, discount: 0, total: 65000, status: 'overdue', issuedDate: '2025-01-02', dueDate: '2025-01-15' },
  { id: 'inv3', invoiceNumber: 'INV-2025-003', studentId: 's001', studentName: 'Adebayo Oluwaseun', className: 'JSS 1A', items: [{ description: 'School Fees - JSS', amount: 50000, quantity: 1, total: 50000 }, { description: 'Development Levy', amount: 15000, quantity: 1, total: 15000 }], subtotal: 65000, discount: 0, total: 65000, status: 'paid', issuedDate: '2025-01-03', dueDate: '2025-02-28', paidDate: '2025-01-20' },
  { id: 'inv4', invoiceNumber: 'INV-2025-004', studentId: 's003', studentName: 'Mohammed Abdullahi', className: 'JSS 3C', items: [{ description: 'School Fees - JSS', amount: 50000, quantity: 1, total: 50000 }], subtotal: 50000, discount: 0, total: 50000, status: 'sent', issuedDate: '2025-01-10', dueDate: '2025-02-28' },
];

export const mockReceipts: Receipt[] = [
  { id: 'rec1', receiptNumber: 'REC-2025-001', invoiceId: 'inv3', studentId: 's001', studentName: 'Adebayo Oluwaseun', className: 'JSS 1A', amount: 65000, paymentMethod: 'bank_transfer', paymentDate: '2025-01-20', issuedBy: 'Mrs. Ajayi (Bursar)', items: [{ description: 'School Fees - JSS', amount: 50000, quantity: 1, total: 50000 }, { description: 'Development Levy', amount: 15000, quantity: 1, total: 15000 }] },
  { id: 'rec2', receiptNumber: 'REC-2025-002', invoiceId: 'inv1', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', amount: 40000, paymentMethod: 'cash', paymentDate: '2025-01-28', issuedBy: 'Mrs. Ajayi (Bursar)', items: [{ description: 'School Fees - SS (Partial)', amount: 40000, quantity: 1, total: 40000 }] },
  { id: 'rec3', receiptNumber: 'REC-2025-003', invoiceId: 'inv1', studentId: 's005', studentName: 'Yusuf Bello', className: 'SS 3A', amount: 65000, paymentMethod: 'online', paymentDate: '2025-01-15', issuedBy: 'System', items: [{ description: 'School Fees - SS', amount: 65000, quantity: 1, total: 65000 }] },
];

export const mockPayments: Payment[] = [
  { id: 'pay1', receiptNumber: 'REC-2025-001', studentId: 's001', studentName: 'Adebayo Oluwaseun', className: 'JSS 1A', amount: 65000, paymentMethod: 'bank_transfer', reference: 'TRF-001-2025', date: '2025-01-20', recordedBy: 'Mrs. Ajayi', feeName: 'School Fees + Levy', isPartial: false, balanceAfter: 0, status: 'confirmed' },
  { id: 'pay2', receiptNumber: 'REC-2025-002', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', amount: 22000, paymentMethod: 'cash', reference: 'CSH-002-2025', date: '2025-01-28', recordedBy: 'Mrs. Ajayi', feeName: 'School Fees - SS (Installment 1)', isPartial: true, balanceAfter: 43000, status: 'confirmed' },
  { id: 'pay3', receiptNumber: 'REC-2025-003', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', amount: 18000, paymentMethod: 'bank_transfer', reference: 'TRF-003-2025', date: '2025-02-10', recordedBy: 'Mrs. Ajayi', feeName: 'School Fees - SS (Installment 2)', isPartial: true, balanceAfter: 25000, status: 'confirmed' },
  { id: 'pay4', receiptNumber: 'REC-2025-004', studentId: 's005', studentName: 'Yusuf Bello', className: 'SS 3A', amount: 65000, paymentMethod: 'online', reference: 'ONL-004-2025', date: '2025-01-15', recordedBy: 'System', feeName: 'School Fees - SS', isPartial: false, balanceAfter: 0, status: 'confirmed' },
  { id: 'pay5', receiptNumber: '', studentId: 's006', studentName: 'Fatima Abubakar', className: 'JSS 2B', amount: 30000, paymentMethod: 'pos', reference: 'POS-005-2025', date: '2025-02-01', recordedBy: 'Mrs. Ajayi', feeName: 'School Fees - JSS (Partial)', isPartial: true, balanceAfter: 20000, status: 'pending' },
];

export const mockLedgerEntries: LedgerEntry[] = [
  { id: 'le1', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', date: '2025-01-05', description: 'School Fees - SS (Invoice)', type: 'debit', amount: 65000, balance: 65000, reference: 'INV-2025-001', category: 'Tuition' },
  { id: 'le2', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', date: '2025-01-05', description: 'Development Levy (Invoice)', type: 'debit', amount: 15000, balance: 80000, reference: 'INV-2025-001', category: 'Levy' },
  { id: 'le3', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', date: '2025-01-05', description: 'Lab Fee (Invoice)', type: 'debit', amount: 10000, balance: 90000, reference: 'INV-2025-001', category: 'Levy' },
  { id: 'le4', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', date: '2025-01-28', description: 'Payment - Cash (Installment 1)', type: 'credit', amount: 22000, balance: 68000, reference: 'REC-2025-002', category: 'Payment' },
  { id: 'le5', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', date: '2025-02-10', description: 'Payment - Transfer (Installment 2)', type: 'credit', amount: 18000, balance: 50000, reference: 'TRF-003-2025', category: 'Payment' },
  { id: 'le6', studentId: 's001', studentName: 'Adebayo Oluwaseun', className: 'JSS 1A', date: '2025-01-03', description: 'School Fees + Levy (Invoice)', type: 'debit', amount: 65000, balance: 65000, reference: 'INV-2025-003', category: 'Tuition' },
  { id: 'le7', studentId: 's001', studentName: 'Adebayo Oluwaseun', className: 'JSS 1A', date: '2025-01-20', description: 'Payment - Bank Transfer', type: 'credit', amount: 65000, balance: 0, reference: 'REC-2025-001', category: 'Payment' },
];

export const mockDiscounts: Discount[] = [
  { id: 'd1', studentId: 's003', studentName: 'Mohammed Abdullahi', className: 'JSS 3C', type: 'scholarship', description: 'Academic excellence scholarship - 50% tuition waiver', percentage: 50, appliedTo: 'School Fees - JSS', status: 'pending', requestedBy: 'Principal', requestDate: '2025-01-15' },
  { id: 'd2', studentId: 's006', studentName: 'Fatima Abubakar', className: 'JSS 2B', type: 'sibling_discount', description: 'Sibling discount - 10% off tuition', percentage: 10, appliedTo: 'School Fees - JSS', status: 'approved', approvedBy: 'Mrs. Ajayi (Bursar)', requestedBy: 'Admin', requestDate: '2025-01-10', approvalDate: '2025-01-12' },
  { id: 'd3', studentId: 's004', studentName: 'Blessing Eze', className: 'SS 1A', type: 'waiver', description: 'Financial hardship waiver - Development Levy', fixedAmount: 15000, appliedTo: 'Development Levy', status: 'rejected', requestedBy: 'Class Teacher', requestDate: '2025-01-08' },
  { id: 'd4', studentId: 's002', studentName: 'Chiamaka Nwosu', className: 'SS 2B', type: 'staff_discount', description: 'Staff ward discount - 20% off all fees', percentage: 20, appliedTo: 'All Fees', status: 'approved', approvedBy: 'Principal', requestedBy: 'HR', requestDate: '2024-12-20', approvalDate: '2024-12-22' },
];

export const mockAuditTrail: AuditEntry[] = [
  { id: 'at1', action: 'payment_recorded', description: 'Payment of ₦65,000 recorded for Adebayo Oluwaseun', performedBy: 'Mrs. Ajayi', performedByRole: 'Bursar', timestamp: '2025-01-20T10:30:00', details: 'Bank transfer payment for School Fees + Development Levy. Reference: TRF-001-2025' },
  { id: 'at2', action: 'invoice_created', description: 'Invoice INV-2025-001 generated for Chiamaka Nwosu', performedBy: 'Mrs. Ajayi', performedByRole: 'Bursar', timestamp: '2025-01-05T09:15:00', details: 'Invoice for School Fees, Development Levy, and Lab Fee totaling ₦90,000' },
  { id: 'at3', action: 'fee_created', description: 'New fee structure created: Late Registration Fine', performedBy: 'Mrs. Ajayi', performedByRole: 'Bursar', timestamp: '2025-01-05T08:00:00', details: 'Fine of ₦5,000 applicable to individual students' },
  { id: 'at4', action: 'discount_applied', description: 'Sibling discount approved for Fatima Abubakar', performedBy: 'Mrs. Ajayi', performedByRole: 'Bursar', timestamp: '2025-01-12T14:20:00', details: '10% sibling discount applied to School Fees - JSS' },
  { id: 'at5', action: 'expense_approved', description: 'Computer Lab Upgrades expense approved', performedBy: 'Mrs. Ajayi', performedByRole: 'Bursar', timestamp: '2025-01-19T16:00:00', details: 'IT Department expense of ₦1,200,000 approved for Computer Lab Upgrades' },
  { id: 'at6', action: 'expense_rejected', description: 'Textbooks expense request rejected', performedBy: 'Mrs. Ajayi', performedByRole: 'Bursar', timestamp: '2025-01-16T11:45:00', details: 'Library Department request for ₦680,000 rejected - budget exceeded' },
  { id: 'at7', action: 'payment_recorded', description: 'Partial payment of ₦22,000 recorded for Chiamaka Nwosu', performedBy: 'Mrs. Ajayi', performedByRole: 'Bursar', timestamp: '2025-01-28T13:00:00', details: 'Cash payment, Installment 1 of School Fees - SS' },
  { id: 'at8', action: 'refund_processed', description: 'Refund of ₦5,000 processed for SS3 student', performedBy: 'Mrs. Ajayi', performedByRole: 'Bursar', timestamp: '2025-01-25T09:30:00', details: 'Late registration fine reversed due to administrative error' },
];
