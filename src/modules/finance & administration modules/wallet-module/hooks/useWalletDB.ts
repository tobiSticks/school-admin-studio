import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export interface WalletData {
  id: string;
  available_balance: number;
  pending_balance: number;
  locked_balance: number;
  wallet_pin_hash: string | null;
  status: string;
}

export interface WalletTransaction {
  id: string;
  wallet_id: string;
  type: string;
  category: string;
  amount: number;
  description: string;
  reference: string;
  status: string;
  balance_after: number;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface WalletSavingsGoal {
  id: string;
  wallet_id: string;
  name: string;
  child_name: string;
  child_class: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  auto_debit: boolean;
  auto_debit_amount: number;
  auto_debit_frequency: string;
  status: string;
  created_at: string;
}

export interface WalletBankAccount {
  id: string;
  wallet_id: string;
  bank_name: string;
  account_number: string;
  account_name: string;
  is_primary: boolean;
  created_at: string;
}

export function useWalletDB(schoolId: string | undefined) {
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<WalletSavingsGoal[]>([]);
  const [bankAccounts, setBankAccounts] = useState<WalletBankAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  // Get current user
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
    });
  }, []);

  const generateReference = useCallback((prefix: string) => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `${prefix}-${date}${random}`;
  }, []);

  // Fetch or create wallet
  const fetchWallet = useCallback(async () => {
    if (!schoolId || !userId) return;
    setIsLoading(true);

    try {
      // Try to get existing wallet
      let { data: w, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('school_id', schoolId)
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error fetching wallet:', error);
        setIsLoading(false);
        return;
      }

      // Auto-create wallet if it doesn't exist
      if (!w) {
        const { data: newWallet, error: createError } = await supabase
          .from('wallets')
          .insert({
            school_id: schoolId,
            user_id: userId,
            available_balance: 0,
            pending_balance: 0,
            locked_balance: 0,
            status: 'active',
          })
          .select()
          .single();

        if (createError) {
          console.error('Error creating wallet:', createError);
          setIsLoading(false);
          return;
        }
        w = newWallet;
      }

      setWallet(w as WalletData);

      // Fetch transactions
      const { data: txns } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('wallet_id', w.id)
        .order('created_at', { ascending: false })
        .limit(100);

      setTransactions((txns as WalletTransaction[]) || []);

      // Fetch savings goals
      const { data: goals } = await supabase
        .from('wallet_savings_goals')
        .select('*')
        .eq('wallet_id', w.id)
        .order('created_at', { ascending: false });

      setSavingsGoals((goals as WalletSavingsGoal[]) || []);

      // Fetch bank accounts
      const { data: banks } = await supabase
        .from('wallet_bank_accounts')
        .select('*')
        .eq('wallet_id', w.id)
        .order('created_at', { ascending: false });

      setBankAccounts((banks as WalletBankAccount[]) || []);
    } catch (err) {
      console.error('Wallet fetch error:', err);
    }
    setIsLoading(false);
  }, [schoolId, userId]);

  useEffect(() => {
    fetchWallet();
  }, [fetchWallet]);

  // Realtime subscription for transactions
  useEffect(() => {
    if (!wallet?.id) return;

    const channel = supabase
      .channel(`wallet-txns-${wallet.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'wallet_transactions',
          filter: `wallet_id=eq.${wallet.id}`,
        },
        (payload) => {
          const newTxn = payload.new as WalletTransaction;
          setTransactions(prev => {
            if (prev.some(t => t.id === newTxn.id)) return prev;
            return [newTxn, ...prev];
          });
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [wallet?.id]);

  const fundWallet = useCallback(async (amount: number, method: string) => {
    if (!wallet || !schoolId || !userId) return;

    const newBalance = wallet.available_balance + amount;
    const ref = generateReference('WLT');

    const { error: txnError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id: wallet.id,
        school_id: schoolId,
        user_id: userId,
        type: 'credit',
        category: 'deposit',
        amount,
        description: `Wallet funding via ${method}`,
        reference: ref,
        status: 'completed',
        balance_after: newBalance,
        metadata: { paymentMethod: method },
      });

    if (txnError) {
      toast({ title: 'Error', description: 'Failed to fund wallet.', variant: 'destructive' });
      return;
    }

    const { error: walletError } = await supabase
      .from('wallets')
      .update({ available_balance: newBalance })
      .eq('id', wallet.id);

    if (walletError) {
      console.error('Wallet update error:', walletError);
    }

    setWallet(prev => prev ? { ...prev, available_balance: newBalance } : prev);
    toast({ title: 'Wallet Funded', description: `₦${amount.toLocaleString()} has been added to your wallet.` });
  }, [wallet, schoolId, userId, generateReference]);

  const withdrawFunds = useCallback(async (amount: number, bankAccountId: string) => {
    if (!wallet || !schoolId || !userId) return;

    const account = bankAccounts.find(a => a.id === bankAccountId);
    if (!account) return;

    if (amount > wallet.available_balance) {
      toast({ title: 'Insufficient Balance', description: 'You do not have enough funds.', variant: 'destructive' });
      return;
    }

    const newBalance = wallet.available_balance - amount;
    const ref = generateReference('WDR');

    const { error: txnError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id: wallet.id,
        school_id: schoolId,
        user_id: userId,
        type: 'debit',
        category: 'withdrawal',
        amount,
        description: `Withdrawal to ${account.bank_name} ****${account.account_number.slice(-4)}`,
        reference: ref,
        status: 'completed',
        balance_after: newBalance,
        metadata: { bankName: account.bank_name, accountNumber: `****${account.account_number.slice(-4)}` },
      });

    if (txnError) {
      toast({ title: 'Error', description: 'Withdrawal failed.', variant: 'destructive' });
      return;
    }

    await supabase.from('wallets').update({ available_balance: newBalance }).eq('id', wallet.id);
    setWallet(prev => prev ? { ...prev, available_balance: newBalance } : prev);
    toast({ title: 'Withdrawal Successful', description: `₦${amount.toLocaleString()} sent to ${account.bank_name}.` });
  }, [wallet, schoolId, userId, bankAccounts, generateReference]);

  const payFees = useCallback(async (childName: string, childClass: string, amount: number) => {
    if (!wallet || !schoolId || !userId) return;

    if (amount > wallet.available_balance) {
      toast({ title: 'Insufficient Balance', description: 'Not enough funds to pay this fee.', variant: 'destructive' });
      return;
    }

    const newBalance = wallet.available_balance - amount;
    const ref = generateReference('FEE');

    const { error: txnError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id: wallet.id,
        school_id: schoolId,
        user_id: userId,
        type: 'debit',
        category: 'fee_payment',
        amount,
        description: `School fees payment - ${childName} (${childClass})`,
        reference: ref,
        status: 'completed',
        balance_after: newBalance,
        metadata: { childName, childClass },
      });

    if (txnError) {
      toast({ title: 'Error', description: 'Fee payment failed.', variant: 'destructive' });
      return;
    }

    await supabase.from('wallets').update({ available_balance: newBalance }).eq('id', wallet.id);
    setWallet(prev => prev ? { ...prev, available_balance: newBalance } : prev);
    toast({ title: 'Payment Successful', description: `₦${amount.toLocaleString()} paid for ${childName}'s school fees.` });

    return ref;
  }, [wallet, schoolId, userId, generateReference]);

  const createSavingsGoal = useCallback(async (goal: {
    name: string;
    childName: string;
    childClass: string;
    targetAmount: number;
    deadline: string;
    autoDebit: boolean;
    autoDebitAmount?: number;
    autoDebitFrequency?: string;
  }) => {
    if (!wallet || !schoolId || !userId) return;

    const { error } = await supabase
      .from('wallet_savings_goals')
      .insert({
        wallet_id: wallet.id,
        school_id: schoolId,
        user_id: userId,
        name: goal.name,
        child_name: goal.childName,
        child_class: goal.childClass,
        target_amount: goal.targetAmount,
        current_amount: 0,
        deadline: goal.deadline || null,
        auto_debit: goal.autoDebit,
        auto_debit_amount: goal.autoDebitAmount || 0,
        auto_debit_frequency: goal.autoDebitFrequency || 'weekly',
        status: 'active',
      });

    if (error) {
      toast({ title: 'Error', description: 'Failed to create savings goal.', variant: 'destructive' });
      return;
    }

    await fetchWallet();
    toast({ title: 'Savings Goal Created', description: `Goal "${goal.name}" created.` });
  }, [wallet, schoolId, userId, fetchWallet]);

  const contributeToGoal = useCallback(async (goalId: string, amount: number) => {
    if (!wallet || !schoolId || !userId) return;

    const goal = savingsGoals.find(g => g.id === goalId);
    if (!goal) return;

    if (amount > wallet.available_balance) {
      toast({ title: 'Insufficient Balance', description: 'Not enough funds.', variant: 'destructive' });
      return;
    }

    const newBalance = wallet.available_balance - amount;
    const newGoalAmount = goal.current_amount + amount;
    const ref = generateReference('SAV');

    const { error: txnError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id: wallet.id,
        school_id: schoolId,
        user_id: userId,
        type: 'debit',
        category: 'savings_contribution',
        amount,
        description: `Contribution to: ${goal.name}`,
        reference: ref,
        status: 'completed',
        balance_after: newBalance,
        metadata: { goalId, childName: goal.child_name },
      });

    if (txnError) {
      toast({ title: 'Error', description: 'Contribution failed.', variant: 'destructive' });
      return;
    }

    await supabase.from('wallets').update({
      available_balance: newBalance,
      locked_balance: wallet.locked_balance + amount,
    }).eq('id', wallet.id);

    await supabase.from('wallet_savings_goals').update({
      current_amount: newGoalAmount,
      status: newGoalAmount >= goal.target_amount ? 'completed' : goal.status,
    }).eq('id', goalId);

    setWallet(prev => prev ? { ...prev, available_balance: newBalance, locked_balance: prev.locked_balance + amount } : prev);
    setSavingsGoals(prev => prev.map(g =>
      g.id === goalId
        ? { ...g, current_amount: newGoalAmount, status: newGoalAmount >= g.target_amount ? 'completed' : g.status }
        : g
    ));
    toast({ title: 'Contribution Successful', description: `₦${amount.toLocaleString()} added to "${goal.name}".` });
  }, [wallet, schoolId, userId, savingsGoals, generateReference]);

  const addBankAccount = useCallback(async (account: { bankName: string; accountNumber: string; accountName: string; isPrimary: boolean }) => {
    if (!wallet || !schoolId || !userId) return;

    const { error } = await supabase
      .from('wallet_bank_accounts')
      .insert({
        wallet_id: wallet.id,
        school_id: schoolId,
        user_id: userId,
        bank_name: account.bankName,
        account_number: account.accountNumber,
        account_name: account.accountName,
        is_primary: account.isPrimary,
      });

    if (error) {
      toast({ title: 'Error', description: 'Failed to add bank account.', variant: 'destructive' });
      return;
    }

    await fetchWallet();
    toast({ title: 'Bank Account Added', description: `${account.bankName} account added.` });
  }, [wallet, schoolId, userId, fetchWallet]);

  const removeBankAccount = useCallback(async (accountId: string) => {
    const { error } = await supabase
      .from('wallet_bank_accounts')
      .delete()
      .eq('id', accountId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to remove bank account.', variant: 'destructive' });
      return;
    }

    setBankAccounts(prev => prev.filter(a => a.id !== accountId));
    toast({ title: 'Bank Account Removed', description: 'Account removed from wallet.' });
  }, []);

  const setWalletPin = useCallback(async (pinHash: string) => {
    if (!wallet) return;

    const { error } = await supabase
      .from('wallets')
      .update({ wallet_pin_hash: pinHash })
      .eq('id', wallet.id);

    if (error) {
      toast({ title: 'Error', description: 'Failed to set PIN.', variant: 'destructive' });
      return;
    }

    setWallet(prev => prev ? { ...prev, wallet_pin_hash: pinHash } : prev);
    toast({ title: 'PIN Set', description: 'Your wallet PIN has been set.' });
  }, [wallet]);

  // Admin functions
  const fetchAllWallets = useCallback(async () => {
    if (!schoolId) return [];

    const { data, error } = await supabase
      .from('wallets')
      .select('*, profiles!wallets_user_id_fkey(full_name, email)')
      .eq('school_id', schoolId);

    if (error) {
      console.error('Error fetching all wallets:', error);
      return [];
    }

    return data || [];
  }, [schoolId]);

  const adminCreditWallet = useCallback(async (targetWalletId: string, targetUserId: string, amount: number, reason: string) => {
    if (!schoolId || !userId) return;

    // Get target wallet current balance
    const { data: targetWallet } = await supabase
      .from('wallets')
      .select('available_balance')
      .eq('id', targetWalletId)
      .single();

    if (!targetWallet) return;

    const newBalance = (targetWallet.available_balance as number) + amount;
    const ref = generateReference('ADM');

    await supabase.from('wallet_transactions').insert({
      wallet_id: targetWalletId,
      school_id: schoolId,
      user_id: targetUserId,
      type: 'credit',
      category: 'deposit',
      amount,
      description: `Admin credit: ${reason}`,
      reference: ref,
      status: 'completed',
      balance_after: newBalance,
      metadata: { addedBy: userId, reason },
    });

    await supabase.from('wallets').update({ available_balance: newBalance }).eq('id', targetWalletId);
    toast({ title: 'Funds Added', description: `₦${amount.toLocaleString()} credited successfully.` });
  }, [schoolId, userId, generateReference]);

  const adminUpdateWalletStatus = useCallback(async (targetWalletId: string, status: string) => {
    const { error } = await supabase
      .from('wallets')
      .update({ status })
      .eq('id', targetWalletId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to update wallet status.', variant: 'destructive' });
      return;
    }

    toast({ title: 'Status Updated', description: `Wallet ${status === 'active' ? 'activated' : 'suspended'}.` });
  }, []);

  return {
    wallet,
    transactions,
    savingsGoals,
    bankAccounts,
    isLoading,
    fundWallet,
    withdrawFunds,
    payFees,
    createSavingsGoal,
    contributeToGoal,
    addBankAccount,
    removeBankAccount,
    setWalletPin,
    fetchAllWallets,
    adminCreditWallet,
    adminUpdateWalletStatus,
    refreshWallet: fetchWallet,
  };
}
