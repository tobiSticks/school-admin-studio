import React, { createContext, useContext, ReactNode } from 'react';
import { AccountantPortalContextType } from '../types';
import { mockStats, mockTransactions, mockPayments, mockReconciliations } from '../data/mockData';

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
    throw new Error('useAccountantPortal must be used within a AccountantPortalProvider');
  }
  return context;
}
