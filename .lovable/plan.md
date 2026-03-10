

## Wallet Module -- Rebuild for Nigerian Schools

### Current State

The entire wallet system is **mock-data driven** with zero database persistence. All balances, transactions, savings goals, bank accounts, and admin wallet management are stored in React state initialized from hardcoded mock data. Nothing survives a page refresh. The parent portal wallet uses localStorage at best.

### Key Gaps

1. **No database** -- all data lost on refresh
2. **No real payment integration** -- fund wallet just updates React state
3. **No receipt generation** -- Nigerian parents need printable receipts for fee payments
4. **No installment payment plans** -- common in Nigerian schools (pay fees in 2-3 installments)
5. **No wallet PIN/security** -- no transaction authorization
6. **No transaction receipt download** -- parents need proof of payment
7. **No notification system** -- no alerts for low balance, due dates, successful payments
8. **Admin cannot suspend/activate wallets** -- buttons exist but do nothing
9. **No fee breakdown visibility** -- parents can't see tuition vs. books vs. uniform
10. **No term/session awareness** -- wallet has no concept of current academic term

### Plan

#### 1. Database Migration -- 4 Tables

**`wallets`**: id, school_id, user_id, available_balance (default 0), pending_balance (default 0), locked_balance (default 0), wallet_pin_hash (nullable), status (active/suspended/frozen), created_at, updated_at

**`wallet_transactions`**: id, wallet_id, school_id, user_id, type (credit/debit), category (deposit/withdrawal/fee_payment/savings_contribution/refund/transfer/interest/installment), amount, description, reference (unique), status (pending/completed/failed), balance_after, metadata (jsonb), created_at

**`wallet_savings_goals`**: id, wallet_id, school_id, user_id, name, child_name, child_class, target_amount, current_amount (default 0), deadline, auto_debit (boolean), auto_debit_amount, auto_debit_frequency, status (active/completed/paused), created_at

**`wallet_bank_accounts`**: id, wallet_id, school_id, user_id, bank_name, account_number, account_name, is_primary (boolean), created_at

RLS: All tables use `user_id = auth.uid()` for parent access + `is_school_admin()` for admin access + `is_super_admin()` for super admin.

Enable realtime on `wallet_transactions` for live updates.

#### 2. Hook: `useWalletDB.ts`

Replace the mock WalletContext with a real database hook:
- `useWalletDB(schoolId)` -- fetches wallet, transactions, goals, bank accounts for current user
- All CRUD operations write to database
- Auto-create wallet row on first access if none exists
- Transaction reference generation with school prefix
- Optimistic updates with rollback on error

#### 3. Installment Payment Plans

Add to fee payment flow:
- Full payment option
- 2-installment plan (60/40 split)
- 3-installment plan (40/30/30 split)
- Custom amount (partial payment)
- Track installment status per child per term

#### 4. Transaction Receipt Generation

Using existing `jspdf`:
- Generate downloadable PDF receipt for every completed transaction
- Receipt includes: school name/logo, parent name, child name, amount, reference, date, payment category
- Add "Download Receipt" button on each transaction in the history
- Receipts match Nigerian school receipt format

#### 5. Wallet PIN Security

- Set 4-digit PIN on first use
- Require PIN for withdrawals and fee payments (not for funding)
- PIN stored as bcrypt hash in `wallets.wallet_pin_hash`
- PIN verification dialog before sensitive transactions

#### 6. Admin Wallet Management -- Database-Backed

- Admin can view all parent wallets for their school from DB
- Admin can add funds (credit) with mandatory reason -- logged as transaction
- Admin can suspend/activate wallets (status update)
- Admin funding logs come from `wallet_transactions` filtered by admin-created entries
- Excel export of all wallet balances

#### 7. Enhanced UI

- Add term/session context to fee payments
- Transaction filter by date range, category, type
- Balance trend mini-chart on overview (last 30 days using recharts)
- Low balance warning when balance < next fee due date amount
- "Share Receipt" button (copy receipt link or download)

### Files to Create
- `supabase/migrations/xxx_wallet_tables.sql`
- `src/modules/finance & administration modules/wallet-module/hooks/useWalletDB.ts`
- `src/modules/finance & administration modules/wallet-module/lib/generateReceipt.ts`
- `src/modules/finance & administration modules/wallet-module/components/WalletPinDialog.tsx`
- `src/modules/finance & administration modules/wallet-module/components/InstallmentSelector.tsx`
- `src/modules/finance & administration modules/wallet-module/components/TransactionReceipt.tsx`
- `src/modules/finance & administration modules/wallet-module/components/BalanceTrendChart.tsx`

### Files to Modify
- `WalletContext.tsx` -- Gut mock data, delegate to `useWalletDB`
- `WalletOverview.tsx` -- Add balance trend chart, low balance warning
- `TransactionList.tsx` -- Add filters (date, category), download receipt button per transaction
- `FundWalletDialog.tsx` -- Wire to DB
- `WithdrawDialog.tsx` -- Add PIN verification before withdrawal
- `PayFeesDialog.tsx` -- Add installment selector, PIN verification, term/session context
- `CreateGoalDialog.tsx` -- Wire to DB
- `ContributeDialog.tsx` -- Wire to DB
- `BankAccountsCard.tsx` -- Wire to DB
- `AutoSaveSettings.tsx` -- Wire to DB
- `AdminWalletTab.tsx` -- Wire to DB, add suspend/activate, Excel export
- `AdminAddFundsDialog.tsx` -- Wire to DB
- `ChildrenOverview.tsx` -- Show fee breakdown and installment status
- `Index.tsx` -- Minor orchestrator updates

