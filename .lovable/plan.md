

## Current State

The Payroll Management module currently generates **mock data** from user profiles using hardcoded role-based pay scales. Nothing is persisted -- all salary figures, allowances, deductions, and payment statuses are calculated on-the-fly and lost on page refresh. There is no way to actually "add" or save payroll for a user.

## Plan

### 1. Create a `payroll_records` database table

Store per-user, per-month payroll entries:

- `id`, `school_id`, `user_id`, `staff_name`, `portal_role`
- `month` (1-12), `year` (e.g. 2026)
- Earnings: `basic_salary`, `housing_allowance`, `transport_allowance`, `meal_allowance`, `other_allowances`, `gross_salary`
- Deductions: `tax_deduction`, `pension_deduction`, `loan_deduction`, `other_deductions`, `total_deductions`
- `net_salary`, `status` (draft/approved/paid/held), `payment_date`
- `bank_name`, `account_number`, `department`, `designation`
- `created_by`, `created_at`, `updated_at`
- Unique constraint on `(user_id, school_id, month, year)`
- RLS: super admins full access, school admins full access for their school, school members can view

### 2. Add "Create Payroll" functionality to the UI

- Add a prominent "Add Payroll" button that opens a dialog
- User selects a staff member (searchable dropdown from profiles + portal roles)
- Pre-fills role-based default salary values but allows full manual override of all earnings and deductions fields
- Live gross/net calculation as values are entered
- Saves to the `payroll_records` table

### 3. Add "Generate Monthly Payroll" bulk action

- Button to auto-generate draft payroll entries for all staff for the selected month/year
- Uses role-based defaults, skipping users who already have an entry for that month
- Each entry saved as "draft" status

### 4. Refactor data loading to use the database

- Replace `generateMockPayroll` with a query to `payroll_records` filtered by selected month/year
- Edit Salary dialog now updates the database record via `supabase.from('payroll_records').update(...)`
- Status changes (approve, pay, hold) also persist to the database
- Bulk approve/pay update multiple records

### 5. Files to create/modify

- **Migration**: Create `payroll_records` table with RLS policies
- **`src/pages/payroll/PayrollManagement.tsx`**: Replace mock data with DB reads/writes, add "Add Payroll" and "Generate Monthly Payroll" dialogs

