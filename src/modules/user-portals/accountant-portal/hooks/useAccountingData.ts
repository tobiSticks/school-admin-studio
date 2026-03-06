import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

// Helper to get current user's school_id
async function getSchoolId() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  const { data } = await supabase.rpc('get_user_school_id', { _user_id: user.id });
  if (!data) throw new Error('No school assigned');
  return { userId: user.id, schoolId: data as string };
}

// ========== Chart of Accounts ==========
export function useChartOfAccounts() {
  return useQuery({
    queryKey: ['accounting', 'chart-of-accounts'],
    queryFn: async () => {
      const { schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_chart_of_accounts')
        .select('*')
        .eq('school_id', schoolId)
        .order('code');
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateAccount() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (account: { code: string; name: string; type: string; description?: string; parent_id?: string }) => {
      const { schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_chart_of_accounts')
        .insert({ ...account, school_id: schoolId })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounting'] });
      toast({ title: 'Account created successfully' });
    },
    onError: (e: Error) => toast({ title: 'Error creating account', description: e.message, variant: 'destructive' }),
  });
}

// ========== Journal Entries ==========
export function useJournalEntries() {
  return useQuery({
    queryKey: ['accounting', 'journal-entries'],
    queryFn: async () => {
      const { schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_journal_entries')
        .select('*')
        .eq('school_id', schoolId)
        .order('date', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useJournalLines(journalEntryId?: string) {
  return useQuery({
    queryKey: ['accounting', 'journal-lines', journalEntryId],
    enabled: !!journalEntryId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('accounting_journal_lines')
        .select('*, accounting_chart_of_accounts(code, name)')
        .eq('journal_entry_id', journalEntryId!);
      if (error) throw error;
      return data;
    },
  });
}

export function useAllJournalEntriesWithLines() {
  return useQuery({
    queryKey: ['accounting', 'journal-entries-with-lines'],
    queryFn: async () => {
      const { schoolId } = await getSchoolId();
      const { data: entries, error: eErr } = await supabase
        .from('accounting_journal_entries')
        .select('*')
        .eq('school_id', schoolId)
        .order('date', { ascending: false });
      if (eErr) throw eErr;
      if (!entries?.length) return [];

      const { data: lines, error: lErr } = await supabase
        .from('accounting_journal_lines')
        .select('*, accounting_chart_of_accounts(code, name)')
        .in('journal_entry_id', entries.map(e => e.id));
      if (lErr) throw lErr;

      return entries.map(entry => ({
        ...entry,
        lines: (lines || []).filter(l => l.journal_entry_id === entry.id).map(l => ({
          ...l,
          accountCode: (l as any).accounting_chart_of_accounts?.code || '',
          accountName: (l as any).accounting_chart_of_accounts?.name || '',
        })),
      }));
    },
  });
}

export function useCreateJournalEntry() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (payload: {
      date: string;
      description: string;
      reference: string;
      academic_session?: string;
      term?: string;
      lines: { account_id: string; debit: number; credit: number; memo?: string }[];
    }) => {
      const { userId, schoolId } = await getSchoolId();
      const { data: entry, error: eErr } = await supabase
        .from('accounting_journal_entries')
        .insert({
          school_id: schoolId,
          date: payload.date,
          description: payload.description,
          reference: payload.reference,
          academic_session: payload.academic_session || '',
          term: payload.term || '',
          created_by: userId,
          status: 'draft',
        })
        .select()
        .single();
      if (eErr) throw eErr;

      const lineInserts = payload.lines.map(l => ({
        journal_entry_id: entry.id,
        account_id: l.account_id,
        debit: l.debit,
        credit: l.credit,
        memo: l.memo || '',
      }));
      const { error: lErr } = await supabase.from('accounting_journal_lines').insert(lineInserts);
      if (lErr) throw lErr;
      return entry;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounting'] });
      toast({ title: 'Journal entry created successfully' });
    },
    onError: (e: Error) => toast({ title: 'Error creating journal entry', description: e.message, variant: 'destructive' }),
  });
}

// ========== Bank Accounts ==========
export function useBankAccounts() {
  return useQuery({
    queryKey: ['accounting', 'bank-accounts'],
    queryFn: async () => {
      const { schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_bank_accounts')
        .select('*')
        .eq('school_id', schoolId)
        .order('bank_name');
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateBankAccount() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (account: { bank_name: string; account_number: string; account_name: string; type: string; balance?: number }) => {
      const { schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_bank_accounts')
        .insert({ ...account, school_id: schoolId })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounting'] });
      toast({ title: 'Bank account added successfully' });
    },
    onError: (e: Error) => toast({ title: 'Error adding bank account', description: e.message, variant: 'destructive' }),
  });
}

// ========== Transactions (Income & Expense) ==========
export function useTransactions() {
  return useQuery({
    queryKey: ['accounting', 'transactions'],
    queryFn: async () => {
      const { schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_transactions')
        .select('*, accounting_chart_of_accounts(code, name)')
        .eq('school_id', schoolId)
        .order('date', { ascending: false });
      if (error) throw error;
      return (data || []).map(t => ({
        ...t,
        accountName: (t as any).accounting_chart_of_accounts?.name || '',
        accountCode: (t as any).accounting_chart_of_accounts?.code || '',
      }));
    },
  });
}

export function useCreateTransaction() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (txn: {
      date: string; type: string; category: string; subcategory?: string;
      description: string; amount: number; payment_method: string;
      reference?: string; account_id?: string; bank_account_id?: string;
      academic_session?: string; term?: string;
    }) => {
      const { userId, schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_transactions')
        .insert({ ...txn, school_id: schoolId, created_by: userId })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounting'] });
      toast({ title: 'Transaction recorded successfully' });
    },
    onError: (e: Error) => toast({ title: 'Error recording transaction', description: e.message, variant: 'destructive' }),
  });
}

// ========== Budget Items ==========
export function useBudgetItems() {
  return useQuery({
    queryKey: ['accounting', 'budget-items'],
    queryFn: async () => {
      const { schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_budget_items')
        .select('*')
        .eq('school_id', schoolId)
        .order('department');
      if (error) throw error;
      return (data || []).map(b => ({
        ...b,
        remaining_amount: Number(b.allocated_amount) - Number(b.spent_amount),
        percent_used: Number(b.allocated_amount) > 0 ? Math.round((Number(b.spent_amount) / Number(b.allocated_amount)) * 100) : 0,
      }));
    },
  });
}

export function useCreateBudgetItem() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (item: {
      department: string; category: string; academic_session: string;
      term?: string; allocated_amount: number;
    }) => {
      const { userId, schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_budget_items')
        .insert({ ...item, school_id: schoolId, created_by: userId })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounting'] });
      toast({ title: 'Budget item created successfully' });
    },
    onError: (e: Error) => toast({ title: 'Error creating budget', description: e.message, variant: 'destructive' }),
  });
}

// ========== Fixed Assets ==========
export function useFixedAssets() {
  return useQuery({
    queryKey: ['accounting', 'fixed-assets'],
    queryFn: async () => {
      const { schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_fixed_assets')
        .select('*')
        .eq('school_id', schoolId)
        .order('name');
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateFixedAsset() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (asset: {
      name: string; category: string; acquisition_date: string;
      acquisition_cost: number; current_value: number;
      depreciation_rate: number; depreciation_method: string;
      location?: string;
    }) => {
      const { userId, schoolId } = await getSchoolId();
      const { data, error } = await supabase
        .from('accounting_fixed_assets')
        .insert({ ...asset, school_id: schoolId, created_by: userId })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['accounting'] });
      toast({ title: 'Asset added successfully' });
    },
    onError: (e: Error) => toast({ title: 'Error adding asset', description: e.message, variant: 'destructive' }),
  });
}

// ========== Dashboard Stats (computed) ==========
export function useAccountingDashboardStats() {
  const { data: transactions } = useTransactions();
  const { data: chartOfAccounts } = useChartOfAccounts();
  const { data: budgets } = useBudgetItems();

  const today = new Date().toISOString().split('T')[0];
  const todayTxns = transactions?.filter(t => t.date === today) || [];
  const allTxns = transactions || [];
  const income = allTxns.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const expense = allTxns.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

  const accounts = chartOfAccounts || [];
  const totalAssets = accounts.filter(a => a.type === 'asset').reduce((s, a) => s + Number(a.balance), 0);
  const totalLiabilities = accounts.filter(a => a.type === 'liability').reduce((s, a) => s + Number(a.balance), 0);

  const totalAllocated = (budgets || []).reduce((s, b) => s + Number(b.allocated_amount), 0);
  const totalSpent = (budgets || []).reduce((s, b) => s + Number(b.spent_amount), 0);
  const budgetUtilization = totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0;

  return {
    todayTransactions: todayTxns.length,
    pendingReconciliation: 0,
    monthlyRevenue: income,
    monthlyExpenses: expense,
    totalAssets,
    totalLiabilities,
    netIncome: income - expense,
    budgetUtilization,
  };
}
