
-- Wallets table
CREATE TABLE public.wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  available_balance NUMERIC NOT NULL DEFAULT 0,
  pending_balance NUMERIC NOT NULL DEFAULT 0,
  locked_balance NUMERIC NOT NULL DEFAULT 0,
  wallet_pin_hash TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(school_id, user_id)
);

-- Wallet transactions
CREATE TABLE public.wallet_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'deposit',
  amount NUMERIC NOT NULL DEFAULT 0,
  description TEXT NOT NULL DEFAULT '',
  reference TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  balance_after NUMERIC NOT NULL DEFAULT 0,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(reference)
);

-- Wallet savings goals
CREATE TABLE public.wallet_savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  child_name TEXT NOT NULL DEFAULT '',
  child_class TEXT NOT NULL DEFAULT '',
  target_amount NUMERIC NOT NULL DEFAULT 0,
  current_amount NUMERIC NOT NULL DEFAULT 0,
  deadline DATE,
  auto_debit BOOLEAN NOT NULL DEFAULT false,
  auto_debit_amount NUMERIC DEFAULT 0,
  auto_debit_frequency TEXT DEFAULT 'weekly',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Wallet bank accounts
CREATE TABLE public.wallet_bank_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID NOT NULL REFERENCES public.wallets(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  account_name TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_bank_accounts ENABLE ROW LEVEL SECURITY;

-- Wallets RLS
CREATE POLICY "wallet_select_own" ON public.wallets FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "wallet_insert_own" ON public.wallets FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "wallet_update_own" ON public.wallets FOR UPDATE TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "wallet_admin_select" ON public.wallets FOR SELECT TO authenticated
  USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "wallet_admin_update" ON public.wallets FOR UPDATE TO authenticated
  USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "wallet_super" ON public.wallets FOR ALL TO authenticated
  USING (is_super_admin(auth.uid()));

-- Transactions RLS
CREATE POLICY "wtxn_select_own" ON public.wallet_transactions FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "wtxn_insert_own" ON public.wallet_transactions FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "wtxn_admin_select" ON public.wallet_transactions FOR SELECT TO authenticated
  USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "wtxn_admin_insert" ON public.wallet_transactions FOR INSERT TO authenticated
  WITH CHECK (is_school_admin(auth.uid(), school_id));
CREATE POLICY "wtxn_super" ON public.wallet_transactions FOR ALL TO authenticated
  USING (is_super_admin(auth.uid()));

-- Savings goals RLS
CREATE POLICY "wgoal_select_own" ON public.wallet_savings_goals FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "wgoal_insert_own" ON public.wallet_savings_goals FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "wgoal_update_own" ON public.wallet_savings_goals FOR UPDATE TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "wgoal_delete_own" ON public.wallet_savings_goals FOR DELETE TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "wgoal_admin_select" ON public.wallet_savings_goals FOR SELECT TO authenticated
  USING (is_school_admin(auth.uid(), school_id));
CREATE POLICY "wgoal_super" ON public.wallet_savings_goals FOR ALL TO authenticated
  USING (is_super_admin(auth.uid()));

-- Bank accounts RLS
CREATE POLICY "wbank_select_own" ON public.wallet_bank_accounts FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "wbank_insert_own" ON public.wallet_bank_accounts FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "wbank_delete_own" ON public.wallet_bank_accounts FOR DELETE TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "wbank_update_own" ON public.wallet_bank_accounts FOR UPDATE TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "wbank_super" ON public.wallet_bank_accounts FOR ALL TO authenticated
  USING (is_super_admin(auth.uid()));

-- Enable realtime for transactions
ALTER PUBLICATION supabase_realtime ADD TABLE public.wallet_transactions;

-- Updated_at trigger for wallets
CREATE TRIGGER update_wallets_updated_at
  BEFORE UPDATE ON public.wallets
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
