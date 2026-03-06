

## Accounting & Finance Module -- Advanced Overhaul for Nigerian Schools

### Current State

The module has 9 sub-pages (Dashboard, General Ledger, Income & Expense, Bank & Cash, Financial Reports, Budget Management, Payroll Overview, Assets & Liabilities, Audit Trail) with good UI but is **entirely mock-data driven** -- no database tables, no CRUD operations, no forms. Every button is non-functional.

### What's Missing for Nigerian School Accounting

1. **No database persistence** -- everything is hardcoded mock data
2. **No CRUD forms** -- "New Journal Entry", "Record Entry", "Add Account", "New Budget", "Add Asset" buttons do nothing
3. **No Nigerian tax compliance** -- PAYE, pension (PenCom), NHF, NSITF calculations
4. **No academic session/term-based accounting** -- Nigerian schools operate on 3-term academic years
5. **No fee tracking integration** -- school fees receivables, outstanding balances
6. **No petty cash management** with imprest system
7. **No multi-currency or VAT support** (7.5% Nigerian VAT)
8. **No PDF report export** (P&L, Balance Sheet, Trial Balance)
9. **No approval workflows** for journal entries and expenses

### Plan (Phased)

Given the scale, I recommend implementing this in phases. **Phase 1** focuses on database tables and making existing pages functional with real CRUD.

---

#### Phase 1: Database Tables & Core CRUD

**New database tables (via migration):**

1. **`accounting_chart_of_accounts`** -- Account code, name, type (asset/liability/equity/revenue/expense), parent_id (for sub-accounts), school_id, balance, is_active, Nigerian school defaults (Tuition Revenue, PAYE Payable, Pension Payable, etc.)

2. **`accounting_journal_entries`** -- date, reference (auto-generated), description, status (draft/posted/reversed), school_id, created_by, approved_by, academic_session, term

3. **`accounting_journal_lines`** -- journal_entry_id, account_id, debit, credit, memo

4. **`accounting_bank_accounts`** -- Nigerian bank names (First Bank, GTBank, UBA, Zenith, Access, etc.), account_number, type, balance, school_id

5. **`accounting_transactions`** -- date, type, category, amount, payment_method, reference, school_id, bank_account_id

6. **`accounting_budget_items`** -- department, category, academic_session, term, allocated, spent, school_id

7. **`accounting_fixed_assets`** -- name, category, acquisition_date, cost, current_value, depreciation_rate, location, school_id

All tables get permissive RLS policies using existing `user_belongs_to_school` and `is_school_admin` functions.

**Frontend CRUD forms:**
- **CreateJournalEntryDialog** -- Multi-line debit/credit entry with account picker, auto-balancing validation
- **RecordIncomeExpenseDialog** -- Category selection with Nigerian school categories (School Fees, Boarding Fees, Uniform Sales, PTA Levy, Development Levy, Exam Fees, etc.)
- **AddBankAccountDialog** -- Dropdown of Nigerian banks
- **CreateBudgetDialog** -- Department + session/term picker
- **AddAssetDialog** -- Asset registration with depreciation method (straight-line/reducing balance)

**Nigerian school-specific categories (seeded):**
- Revenue: Tuition Fees, Boarding Fees, Registration Fees, PTA Levy, Development Levy, Exam Fees, Uniform/Books Sales, Transport Fees
- Expenses: Staff Salaries, PAYE Tax, Pension Contributions, NSITF, NHF, Utilities (NEPA/PHCN), Generator Fuel, Maintenance, Teaching Materials, Exam Costs
- Assets: School Buses, Generators, Lab Equipment, Furniture, Computer Systems, Library Resources

**Hook refactoring:**
- Replace `useAccountantPortal` context (mock data) with a new `useAccountingData` hook that fetches from database
- Each sub-page gets its own query hook for lazy loading

**PDF Export:**
- Add PDF generation for Trial Balance, P&L Statement, Balance Sheet using existing `jspdf` + `jspdf-autotable`
- School letterhead with logo on exported reports

### Files to Create/Modify

**New files:**
- `supabase/migrations/xxx_create_accounting_tables.sql` -- All 7 tables + RLS + seed default chart of accounts
- `src/modules/user-portals/accountant-portal/hooks/useAccountingData.ts` -- Database queries
- `src/modules/user-portals/accountant-portal/components/CreateJournalEntryDialog.tsx`
- `src/modules/user-portals/accountant-portal/components/RecordIncomeExpenseDialog.tsx`
- `src/modules/user-portals/accountant-portal/components/AddBankAccountDialog.tsx`
- `src/modules/user-portals/accountant-portal/components/CreateBudgetDialog.tsx`
- `src/modules/user-portals/accountant-portal/components/AddAssetDialog.tsx`
- `src/modules/user-portals/accountant-portal/lib/exportReports.ts` -- PDF export utilities

**Modified files:**
- `src/modules/user-portals/accountant-portal/contexts/AccountantPortalContext.tsx` -- Switch from mock to DB
- All 9 page files -- Wire up real data + functional buttons
- `src/modules/user-portals/accountant-portal/types/index.ts` -- Align types with DB schema

This is a large implementation. Shall I proceed with Phase 1?

