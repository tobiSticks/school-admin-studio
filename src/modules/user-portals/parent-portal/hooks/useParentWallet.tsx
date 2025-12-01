import { useState } from 'react';
import { 
  WalletBalance, 
  SavingsGoal, 
  Transaction, 
  BankAccount, 
  Child, 
  AutoSaveSettings 
} from '@/modules/finance & administration modules/wallet-module/types';
import { toast } from '@/hooks/use-toast';

// Initialize parent-specific wallet data
const initializeParentWallet = (parentId: string) => {
  const storageKey = `parent_wallet_${parentId}`;
  const stored = localStorage.getItem(storageKey);
  
  if (stored) {
    return JSON.parse(stored);
  }
  
  // Default wallet state for new parent
  return {
    balance: {
      available: 0,
      pending: 0,
      locked: 0,
      total: 0,
    },
    transactions: [],
    savingsGoals: [],
    bankAccounts: [],
    autoSaveSettings: {
      enabled: false,
      amount: 0,
      frequency: 'monthly' as const,
      nextDebitDate: new Date(),
    },
  };
};

export const useParentWallet = (parentId: string, children: Child[]) => {
  const storageKey = `parent_wallet_${parentId}`;
  
  const [walletData, setWalletData] = useState(() => initializeParentWallet(parentId));

  const saveToStorage = (data: any) => {
    localStorage.setItem(storageKey, JSON.stringify(data));
    setWalletData(data);
  };

  const generateReference = (prefix: string) => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${prefix}-${date}-${random}`;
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
      balanceAfter: walletData.balance.available + amount,
      createdAt: new Date(),
      metadata: { paymentMethod: method },
    };

    const newData = {
      ...walletData,
      transactions: [newTransaction, ...walletData.transactions],
      balance: {
        ...walletData.balance,
        available: walletData.balance.available + amount,
        total: walletData.balance.total + amount,
      },
    };

    saveToStorage(newData);

    toast({
      title: 'Wallet Funded',
      description: `₦${amount.toLocaleString()} has been added to your wallet.`,
    });
  };

  const withdrawFunds = async (amount: number, bankAccountId: string) => {
    const account = walletData.bankAccounts.find((a: BankAccount) => a.id === bankAccountId);
    if (!account) return;

    if (amount > walletData.balance.available) {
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
      balanceAfter: walletData.balance.available - amount,
      createdAt: new Date(),
      metadata: { 
        bankName: account.bankName, 
        accountNumber: `****${account.accountNumber.slice(-4)}` 
      },
    };

    const newData = {
      ...walletData,
      transactions: [newTransaction, ...walletData.transactions],
      balance: {
        ...walletData.balance,
        available: walletData.balance.available - amount,
        total: walletData.balance.total - amount,
      },
    };

    saveToStorage(newData);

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

    const newData = {
      ...walletData,
      savingsGoals: [...walletData.savingsGoals, newGoal],
    };

    saveToStorage(newData);

    toast({
      title: 'Savings Goal Created',
      description: `Goal "${goal.name}" has been created successfully.`,
    });
  };

  const contributToGoal = (goalId: string, amount: number) => {
    if (amount > walletData.balance.available) {
      toast({
        title: 'Insufficient Balance',
        description: 'You do not have enough funds for this contribution.',
        variant: 'destructive',
      });
      return;
    }

    const goal = walletData.savingsGoals.find((g: SavingsGoal) => g.id === goalId);
    if (!goal) return;

    const newTransaction: Transaction = {
      id: `txn-${Date.now()}`,
      type: 'debit',
      category: 'savings_contribution',
      amount,
      description: `Contribution to: ${goal.name}`,
      reference: generateReference('SAV'),
      status: 'completed',
      balanceAfter: walletData.balance.available - amount,
      createdAt: new Date(),
      metadata: { goalId, childName: goal.childName },
    };

    const newData = {
      ...walletData,
      transactions: [newTransaction, ...walletData.transactions],
      balance: {
        ...walletData.balance,
        available: walletData.balance.available - amount,
        locked: walletData.balance.locked + amount,
      },
      savingsGoals: walletData.savingsGoals.map((g: SavingsGoal) => {
        if (g.id === goalId) {
          const newAmount = g.currentAmount + amount;
          return {
            ...g,
            currentAmount: newAmount,
            status: newAmount >= g.targetAmount ? 'completed' : g.status,
          };
        }
        return g;
      }),
    };

    saveToStorage(newData);

    toast({
      title: 'Contribution Successful',
      description: `₦${amount.toLocaleString()} added to "${goal.name}".`,
    });
  };

  const payFees = async (childId: string, amount: number) => {
    const child = children.find(c => c.id === childId);
    if (!child) return;

    if (amount > walletData.balance.available) {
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
      balanceAfter: walletData.balance.available - amount,
      createdAt: new Date(),
      metadata: { childName: child.name },
    };

    const newData = {
      ...walletData,
      transactions: [newTransaction, ...walletData.transactions],
      balance: {
        ...walletData.balance,
        available: walletData.balance.available - amount,
        total: walletData.balance.total - amount,
      },
    };

    saveToStorage(newData);

    toast({
      title: 'Payment Successful',
      description: `₦${amount.toLocaleString()} paid for ${child.name}'s school fees.`,
    });
  };

  const updateAutoSave = (settings: Partial<AutoSaveSettings>) => {
    const newData = {
      ...walletData,
      autoSaveSettings: { ...walletData.autoSaveSettings, ...settings },
    };

    saveToStorage(newData);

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

    const newData = {
      ...walletData,
      bankAccounts: [...walletData.bankAccounts, newAccount],
    };

    saveToStorage(newData);

    toast({
      title: 'Bank Account Added',
      description: `${account.bankName} account ending in ${account.accountNumber.slice(-4)} has been added.`,
    });
  };

  const removeBankAccount = (accountId: string) => {
    const newData = {
      ...walletData,
      bankAccounts: walletData.bankAccounts.filter((a: BankAccount) => a.id !== accountId),
    };

    saveToStorage(newData);

    toast({
      title: 'Bank Account Removed',
      description: 'The bank account has been removed from your wallet.',
    });
  };

  return {
    balance: walletData.balance,
    transactions: walletData.transactions,
    savingsGoals: walletData.savingsGoals,
    children,
    bankAccounts: walletData.bankAccounts,
    autoSaveSettings: walletData.autoSaveSettings,
    fundWallet,
    withdrawFunds,
    createSavingsGoal,
    contributToGoal,
    payFees,
    updateAutoSave,
    addBankAccount,
    removeBankAccount,
  };
};
