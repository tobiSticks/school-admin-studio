import React, { createContext, useContext, useState, ReactNode } from 'react';
import { 
  WalletBalance, 
  SavingsGoal, 
  Transaction, 
  BankAccount, 
  Child, 
  AutoSaveSettings,
  WalletContextType 
} from '../types';
import { 
  mockBalance, 
  mockSavingsGoals, 
  mockTransactions, 
  mockBankAccounts, 
  mockChildren,
  mockAutoSaveSettings 
} from '../data/mockData';
import { toast } from '@/hooks/use-toast';

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider = ({ children: childrenProp }: { children: ReactNode }) => {
  const [balance, setBalance] = useState<WalletBalance>(mockBalance);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(mockSavingsGoals);
  const [children] = useState<Child[]>(mockChildren);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>(mockBankAccounts);
  const [autoSaveSettings, setAutoSaveSettings] = useState<AutoSaveSettings>(mockAutoSaveSettings);

  const generateReference = (prefix: string) => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    return `${prefix}-${date}${random}`;
  };

  const fundWallet = async (amount: number, method: string) => {
    const newTransaction: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'credit',
      category: 'deposit',
      amount,
      description: `Wallet funding via ${method}`,
      reference: generateReference('WLT'),
      status: 'completed',
      balanceAfter: balance.available + amount,
      createdAt: new Date(),
      metadata: { paymentMethod: method },
    };

    setTransactions(prev => [newTransaction, ...prev]);
    setBalance(prev => ({
      ...prev,
      available: prev.available + amount,
      total: prev.total + amount,
    }));

    toast({
      title: 'Wallet Funded',
      description: `₦${amount.toLocaleString()} has been added to your wallet.`,
    });
  };

  const withdrawFunds = async (amount: number, bankAccountId: string) => {
    const account = bankAccounts.find(a => a.id === bankAccountId);
    if (!account) return;

    if (amount > balance.available) {
      toast({
        title: 'Insufficient Balance',
        description: 'You do not have enough funds for this withdrawal.',
        variant: 'destructive',
      });
      return;
    }

    const newTransaction: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'debit',
      category: 'withdrawal',
      amount,
      description: `Withdrawal to ${account.bankName} ****${account.accountNumber.slice(-4)}`,
      reference: generateReference('WDR'),
      status: 'completed',
      balanceAfter: balance.available - amount,
      createdAt: new Date(),
      metadata: { 
        bankName: account.bankName, 
        accountNumber: `****${account.accountNumber.slice(-4)}` 
      },
    };

    setTransactions(prev => [newTransaction, ...prev]);
    setBalance(prev => ({
      ...prev,
      available: prev.available - amount,
      total: prev.total - amount,
    }));

    toast({
      title: 'Withdrawal Successful',
      description: `₦${amount.toLocaleString()} has been sent to your ${account.bankName} account.`,
    });
  };

  const createSavingsGoal = (goal: Omit<SavingsGoal, 'id' | 'currentAmount' | 'status' | 'createdAt'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: `goal-${Date.now()}`,
      currentAmount: 0,
      status: 'active',
      createdAt: new Date(),
    };

    setSavingsGoals(prev => [...prev, newGoal]);
    toast({
      title: 'Savings Goal Created',
      description: `Goal "${goal.name}" has been created successfully.`,
    });
  };

  const contributToGoal = (goalId: string, amount: number) => {
    if (amount > balance.available) {
      toast({
        title: 'Insufficient Balance',
        description: 'You do not have enough funds for this contribution.',
        variant: 'destructive',
      });
      return;
    }

    const goal = savingsGoals.find(g => g.id === goalId);
    if (!goal) return;

    const newTransaction: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'debit',
      category: 'savings_contribution',
      amount,
      description: `Contribution to: ${goal.name}`,
      reference: generateReference('SAV'),
      status: 'completed',
      balanceAfter: balance.available - amount,
      createdAt: new Date(),
      metadata: { goalId, childName: goal.childName },
    };

    setTransactions(prev => [newTransaction, ...prev]);
    setBalance(prev => ({
      ...prev,
      available: prev.available - amount,
      locked: prev.locked + amount,
    }));

    setSavingsGoals(prev => prev.map(g => {
      if (g.id === goalId) {
        const newAmount = g.currentAmount + amount;
        return {
          ...g,
          currentAmount: newAmount,
          status: newAmount >= g.targetAmount ? 'completed' : g.status,
        };
      }
      return g;
    }));

    toast({
      title: 'Contribution Successful',
      description: `₦${amount.toLocaleString()} added to "${goal.name}".`,
    });
  };

  const payFees = async (childId: string, amount: number) => {
    const child = children.find(c => c.id === childId);
    if (!child) return;

    if (amount > balance.available) {
      toast({
        title: 'Insufficient Balance',
        description: 'You do not have enough funds to pay this fee.',
        variant: 'destructive',
      });
      return;
    }

    const newTransaction: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'debit',
      category: 'fee_payment',
      amount,
      description: `School fees payment - ${child.name} (${child.class})`,
      reference: generateReference('FEE'),
      status: 'completed',
      balanceAfter: balance.available - amount,
      createdAt: new Date(),
      metadata: { childName: child.name },
    };

    setTransactions(prev => [newTransaction, ...prev]);
    setBalance(prev => ({
      ...prev,
      available: prev.available - amount,
      total: prev.total - amount,
    }));

    toast({
      title: 'Payment Successful',
      description: `₦${amount.toLocaleString()} paid for ${child.name}'s school fees.`,
    });
  };

  const updateAutoSave = (settings: Partial<AutoSaveSettings>) => {
    setAutoSaveSettings(prev => ({ ...prev, ...settings }));
    toast({
      title: 'Auto-Save Updated',
      description: 'Your auto-save settings have been updated.',
    });
  };

  const addBankAccount = (account: Omit<BankAccount, 'id'>) => {
    const newAccount: BankAccount = {
      ...account,
      id: `bank-${Date.now()}`,
    };
    setBankAccounts(prev => [...prev, newAccount]);
    toast({
      title: 'Bank Account Added',
      description: `${account.bankName} account ending in ${account.accountNumber.slice(-4)} has been added.`,
    });
  };

  const removeBankAccount = (accountId: string) => {
    setBankAccounts(prev => prev.filter(a => a.id !== accountId));
    toast({
      title: 'Bank Account Removed',
      description: 'The bank account has been removed from your wallet.',
    });
  };

  return (
    <WalletContext.Provider
      value={{
        balance,
        transactions,
        savingsGoals,
        children,
        bankAccounts,
        autoSaveSettings,
        fundWallet,
        withdrawFunds,
        createSavingsGoal,
        contributToGoal,
        payFees,
        updateAutoSave,
        addBankAccount,
        removeBankAccount,
      }}
    >
      {childrenProp}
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
