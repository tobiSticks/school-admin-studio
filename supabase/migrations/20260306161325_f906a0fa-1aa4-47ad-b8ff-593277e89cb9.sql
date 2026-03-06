
-- ============================================
-- Accounting & Finance Module - Database Tables
-- ============================================

-- 1. Chart of Accounts
CREATE TABLE public.accounting_chart_of_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('asset', 'liability', 'equity', 'revenue', 'expense')),
  parent_id UUID REFERENCES public.accounting_chart_of_accounts(id),
  balance DECIMAL(15,2) DEFAULT 0.00,
  is_active BOOLEAN DEFAULT true,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(school_id, code)
);

ALTER TABLE public.accounting_chart_of_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "acct_coa_select" ON public.accounting_chart_of_accounts AS PERMISSIVE FOR SELECT TO authenticated USING (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "acct_coa_insert" ON public.accounting_chart_of_accounts AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_coa_update" ON public.accounting_chart_of_accounts AS PERMISSIVE FOR UPDATE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_coa_delete" ON public.accounting_chart_of_accounts AS PERMISSIVE FOR DELETE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_coa_super" ON public.accounting_chart_of_accounts AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));

-- 2. Journal Entries
CREATE TABLE public.accounting_journal_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  reference TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'posted', 'reversed')),
  academic_session TEXT DEFAULT '',
  term TEXT DEFAULT '',
  created_by UUID NOT NULL,
  approved_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.accounting_journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "acct_je_select" ON public.accounting_journal_entries AS PERMISSIVE FOR SELECT TO authenticated USING (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "acct_je_insert" ON public.accounting_journal_entries AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "acct_je_update" ON public.accounting_journal_entries AS PERMISSIVE FOR UPDATE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_je_delete" ON public.accounting_journal_entries AS PERMISSIVE FOR DELETE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_je_super" ON public.accounting_journal_entries AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));

-- 3. Journal Lines
CREATE TABLE public.accounting_journal_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id UUID NOT NULL REFERENCES public.accounting_journal_entries(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES public.accounting_chart_of_accounts(id),
  debit DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  credit DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  memo TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.accounting_journal_lines ENABLE ROW LEVEL SECURITY;

-- Journal lines inherit access from their parent journal entry
CREATE POLICY "acct_jl_select" ON public.accounting_journal_lines AS PERMISSIVE FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.accounting_journal_entries je WHERE je.id = journal_entry_id AND public.user_belongs_to_school(auth.uid(), je.school_id))
);
CREATE POLICY "acct_jl_insert" ON public.accounting_journal_lines AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (
  EXISTS (SELECT 1 FROM public.accounting_journal_entries je WHERE je.id = journal_entry_id AND public.user_belongs_to_school(auth.uid(), je.school_id))
);
CREATE POLICY "acct_jl_delete" ON public.accounting_journal_lines AS PERMISSIVE FOR DELETE TO authenticated USING (
  EXISTS (SELECT 1 FROM public.accounting_journal_entries je WHERE je.id = journal_entry_id AND public.is_school_admin(auth.uid(), je.school_id))
);
CREATE POLICY "acct_jl_super" ON public.accounting_journal_lines AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));

-- 4. Bank Accounts
CREATE TABLE public.accounting_bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  account_name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'current' CHECK (type IN ('current', 'savings', 'fixed_deposit', 'domiciliary')),
  balance DECIMAL(15,2) DEFAULT 0.00,
  last_reconciled DATE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.accounting_bank_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "acct_ba_select" ON public.accounting_bank_accounts AS PERMISSIVE FOR SELECT TO authenticated USING (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "acct_ba_insert" ON public.accounting_bank_accounts AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_ba_update" ON public.accounting_bank_accounts AS PERMISSIVE FOR UPDATE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_ba_delete" ON public.accounting_bank_accounts AS PERMISSIVE FOR DELETE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_ba_super" ON public.accounting_bank_accounts AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));

-- 5. Transactions (Income & Expense)
CREATE TABLE public.accounting_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  category TEXT NOT NULL DEFAULT '',
  subcategory TEXT DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  payment_method TEXT DEFAULT 'cash' CHECK (payment_method IN ('cash', 'bank_transfer', 'cheque', 'pos', 'online')),
  reference TEXT DEFAULT '',
  account_id UUID REFERENCES public.accounting_chart_of_accounts(id),
  bank_account_id UUID REFERENCES public.accounting_bank_accounts(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('approved', 'pending', 'rejected')),
  created_by UUID NOT NULL,
  approved_by UUID,
  academic_session TEXT DEFAULT '',
  term TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.accounting_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "acct_txn_select" ON public.accounting_transactions AS PERMISSIVE FOR SELECT TO authenticated USING (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "acct_txn_insert" ON public.accounting_transactions AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "acct_txn_update" ON public.accounting_transactions AS PERMISSIVE FOR UPDATE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_txn_delete" ON public.accounting_transactions AS PERMISSIVE FOR DELETE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_txn_super" ON public.accounting_transactions AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));

-- 6. Budget Items
CREATE TABLE public.accounting_budget_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  department TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  academic_session TEXT NOT NULL DEFAULT '',
  term TEXT DEFAULT '',
  allocated_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  spent_amount DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  status TEXT NOT NULL DEFAULT 'on_track' CHECK (status IN ('on_track', 'warning', 'over_budget')),
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.accounting_budget_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "acct_budget_select" ON public.accounting_budget_items AS PERMISSIVE FOR SELECT TO authenticated USING (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "acct_budget_insert" ON public.accounting_budget_items AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_budget_update" ON public.accounting_budget_items AS PERMISSIVE FOR UPDATE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_budget_delete" ON public.accounting_budget_items AS PERMISSIVE FOR DELETE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_budget_super" ON public.accounting_budget_items AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));

-- 7. Fixed Assets
CREATE TABLE public.accounting_fixed_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  acquisition_date DATE NOT NULL DEFAULT CURRENT_DATE,
  acquisition_cost DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  current_value DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  depreciation_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  depreciation_method TEXT NOT NULL DEFAULT 'straight_line' CHECK (depreciation_method IN ('straight_line', 'reducing_balance')),
  accumulated_depreciation DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  location TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disposed', 'written_off')),
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.accounting_fixed_assets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "acct_fa_select" ON public.accounting_fixed_assets AS PERMISSIVE FOR SELECT TO authenticated USING (public.user_belongs_to_school(auth.uid(), school_id));
CREATE POLICY "acct_fa_insert" ON public.accounting_fixed_assets AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_fa_update" ON public.accounting_fixed_assets AS PERMISSIVE FOR UPDATE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_fa_delete" ON public.accounting_fixed_assets AS PERMISSIVE FOR DELETE TO authenticated USING (public.is_school_admin(auth.uid(), school_id));
CREATE POLICY "acct_fa_super" ON public.accounting_fixed_assets AS PERMISSIVE FOR ALL TO authenticated USING (public.is_super_admin(auth.uid()));

-- Updated_at triggers
CREATE TRIGGER update_acct_coa_updated_at BEFORE UPDATE ON public.accounting_chart_of_accounts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_acct_je_updated_at BEFORE UPDATE ON public.accounting_journal_entries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_acct_ba_updated_at BEFORE UPDATE ON public.accounting_bank_accounts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_acct_txn_updated_at BEFORE UPDATE ON public.accounting_transactions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_acct_budget_updated_at BEFORE UPDATE ON public.accounting_budget_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_acct_fa_updated_at BEFORE UPDATE ON public.accounting_fixed_assets FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
