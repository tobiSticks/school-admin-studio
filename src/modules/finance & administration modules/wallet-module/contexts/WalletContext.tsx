import React, { createContext, useContext, ReactNode } from 'react';
import { useWalletDB, WalletTransaction, WalletSavingsGoal, WalletBankAccount } from '../hooks/useWalletDB';
import { useActiveSchool } from '@/contexts/ActiveSchoolContext';

export interface WalletContextValue {
  wallet: ReturnType<typeof useWalletDB>['wallet'];
  transactions: WalletTransaction[];
  savingsGoals: WalletSavingsGoal[];
  bankAccounts: WalletBankAccount[];
  isLoading: boolean;
  fundWallet: (amount: number, method: string) => Promise<void>;
  withdrawFunds: (amount: number, bankAccountId: string) => Promise<void>;
  payFees: (childName: string, childClass: string, amount: number) => Promise<string | undefined>;
  createSavingsGoal: (goal: {
    name: string; childName: string; childClass: string;
    targetAmount: number; deadline: string;
    autoDebit: boolean; autoDebitAmount?: number; autoDebitFrequency?: string;
  }) => Promise<void>;
  contributeToGoal: (goalId: string, amount: number) => Promise<void>;
  addBankAccount: (account: { bankName: string; accountNumber: string; accountName: string; isPrimary: boolean }) => Promise<void>;
  removeBankAccount: (accountId: string) => Promise<void>;
  setWalletPin: (pinHash: string) => Promise<void>;
  fetchAllWallets: () => Promise<unknown[]>;
  adminCreditWallet: (targetWalletId: string, targetUserId: string, amount: number, reason: string) => Promise<void>;
  adminUpdateWalletStatus: (targetWalletId: string, status: string) => Promise<void>;
  refreshWallet: () => Promise<void>;
}

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

export const WalletProvider = ({ children }: { children: ReactNode }) => {
  const { activeSchool } = useActiveSchool();
  const walletDB = useWalletDB(activeSchool?.school_id);

  return (
    <WalletContext.Provider value={walletDB}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
