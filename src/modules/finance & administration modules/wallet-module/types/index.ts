export interface WalletBalance {
  available: number;
  pending: number;
  locked: number;
  total: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  childName: string;
  childClass: string;
  targetAmount: number;
  currentAmount: number;
  deadline: Date;
  autoDebit: boolean;
  autoDebitAmount?: number;
  autoDebitFrequency?: 'daily' | 'weekly' | 'monthly';
  status: 'active' | 'completed' | 'paused';
  createdAt: Date;
}

export interface Transaction {
  id: string;
  type: 'credit' | 'debit';
  category: 'deposit' | 'withdrawal' | 'fee_payment' | 'savings_contribution' | 'refund' | 'transfer' | 'interest';
  amount: number;
  description: string;
  reference: string;
  status: 'pending' | 'completed' | 'failed';
  balanceAfter: number;
  createdAt: Date;
  metadata?: {
    goalId?: string;
    childName?: string;
    paymentMethod?: string;
    bankName?: string;
    accountNumber?: string;
  };
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  isPrimary: boolean;
}

export interface Child {
  id: string;
  name: string;
  class: string;
  admissionNumber: string;
  termFee: number;
  outstandingBalance: number;
}

export interface AutoSaveSettings {
  enabled: boolean;
  amount: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  nextDebitDate: Date;
  sourceAccount?: string;
}

export interface WalletContextType {
  balance: WalletBalance;
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  children: Child[];
  bankAccounts: BankAccount[];
  autoSaveSettings: AutoSaveSettings;
  fundWallet: (amount: number, method: string) => Promise<void>;
  withdrawFunds: (amount: number, bankAccountId: string) => Promise<void>;
  createSavingsGoal: (goal: Omit<SavingsGoal, 'id' | 'currentAmount' | 'status' | 'createdAt'>) => void;
  contributToGoal: (goalId: string, amount: number) => void;
  payFees: (childId: string, amount: number) => Promise<void>;
  updateAutoSave: (settings: Partial<AutoSaveSettings>) => void;
  addBankAccount: (account: Omit<BankAccount, 'id'>) => void;
  removeBankAccount: (accountId: string) => void;
}
