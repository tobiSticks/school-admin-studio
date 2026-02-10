import React, { createContext, useContext, ReactNode } from 'react';
import { BursarPortalContextType } from '../types';
import {
  mockStats, mockFinancialSummary, mockFeeCollections, mockExpenseRequests,
  mockBudgetAllocations, mockFeeStructures, mockStudentBillings, mockInvoices,
  mockReceipts, mockPayments, mockLedgerEntries, mockDiscounts, mockAuditTrail
} from '../data/mockData';

const BursarPortalContext = createContext<BursarPortalContextType | undefined>(undefined);

export function BursarPortalProvider({ children }: { children: ReactNode }) {
  const refreshData = () => {
    console.log('Refreshing bursar portal data...');
  };

  const value: BursarPortalContextType = {
    stats: mockStats,
    financialSummary: mockFinancialSummary,
    feeCollections: mockFeeCollections,
    expenseRequests: mockExpenseRequests,
    budgetAllocations: mockBudgetAllocations,
    feeStructures: mockFeeStructures,
    studentBillings: mockStudentBillings,
    invoices: mockInvoices,
    receipts: mockReceipts,
    payments: mockPayments,
    ledgerEntries: mockLedgerEntries,
    discounts: mockDiscounts,
    auditTrail: mockAuditTrail,
    refreshData
  };

  return (
    <BursarPortalContext.Provider value={value}>
      {children}
    </BursarPortalContext.Provider>
  );
}

export function useBursarPortal() {
  const context = useContext(BursarPortalContext);
  if (context === undefined) {
    throw new Error('useBursarPortal must be used within a BursarPortalProvider');
  }
  return context;
}
