import React, { createContext, useContext, ReactNode } from 'react';
import { AccountantPortalContextType } from '../types';
import {
  mockStats, mockTransactions, mockPayments, mockReconciliations,
  mockChartOfAccounts, mockJournalEntries, mockIncomeExpenses,
  mockBankAccounts, mockCashbook, mockBudgets, mockPayrollSummaries,
  mockFixedAssets, mockAuditLog, mockTrialBalance
} from '../data/mockData';

const AccountantPortalContext = createContext<AccountantPortalContextType | undefined>(undefined);

export function AccountantPortalProvider({ children }: { children: ReactNode }) {
  const refreshData = () => {
    console.log('Refreshing accountant portal data...');
  };

  const value: AccountantPortalContextType = {
    stats: mockStats,
    transactions: mockTransactions,
    payments: mockPayments,
    reconciliations: mockReconciliations,
    chartOfAccounts: mockChartOfAccounts,
    journalEntries: mockJournalEntries,
    incomeExpenses: mockIncomeExpenses,
    bankAccounts: mockBankAccounts,
    cashbook: mockCashbook,
    budgets: mockBudgets,
    payrollSummaries: mockPayrollSummaries,
    fixedAssets: mockFixedAssets,
    auditLog: mockAuditLog,
    trialBalance: mockTrialBalance,
    refreshData
  };

  return (
    <AccountantPortalContext.Provider value={value}>
      {children}
    </AccountantPortalContext.Provider>
  );
}

export function useAccountantPortal() {
  const context = useContext(AccountantPortalContext);
  if (context === undefined) {
    throw new Error('useAccountantPortal must be used within an AccountantPortalProvider');
  }
  return context;
}
