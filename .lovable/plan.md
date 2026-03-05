

## Payroll Management Improvements

After reviewing the current 1135-line implementation, here are the gaps and improvements to be made:

### What exists now
- Basic CRUD: Add individual payroll, generate monthly bulk, edit salary, status workflow (draft > approved > paid > held)
- 4 tabs: Overview, Payroll Sheet, By Role, Deductions
- Payslip view dialog, summary cards, filters by role/status/search
- Export button exists but is non-functional (no handler)

### Improvements to implement

**1. PDF Payslip Export**
- Wire the payslip dialog to generate a downloadable PDF using jspdf (already installed) with school branding, earnings/deductions breakdown, and net salary
- Wire the "Export" button on the Payroll Sheet to export the full payroll table as PDF or Excel (xlsx is installed)

**2. Payroll History Tab**
- Add a 5th tab "History" showing month-over-month comparison
- Query previous months' totals and display a trend chart using recharts (installed) for gross/net over last 6-12 months
- Allow clicking a past month to load that month's payroll sheet

**3. Salary Increment / Adjustment Tracking**
- Add a confirmation dialog before bulk approve/pay with a summary of totals
- Track salary changes: when editing salary, store the previous values as a note or log so admins can see adjustment history

**4. Delete Payroll Entry**
- Add ability to delete individual draft payroll records (only drafts, not approved/paid)
- Add "Delete All Drafts" bulk action

**5. Bank Details Integration**
- Pull bank_name and account_number from staff_profiles table when creating/generating payroll so payslips show real banking info
- Display bank details in the payroll sheet as a hidden column or in payslip

**6. Payroll Summary Report Card**
- Add a comparison indicator on summary cards showing change vs previous month (e.g., "+5% from last month")
- Show average salary per staff member

**7. Copy Previous Month**
- Add "Copy from Previous Month" button that duplicates last month's payroll as draft entries for current month, preserving custom salary adjustments rather than using role defaults

### Technical approach
- All changes in `src/pages/payroll/PayrollManagement.tsx` (split into sub-components if it grows too large)
- PDF generation using `jspdf` + `jspdf-autotable` (both installed)
- Excel export using `xlsx` (installed)
- Charts using `recharts` (installed)
- No database schema changes needed -- all data is already in `payroll_records`

### Files to create/modify
- **`src/pages/payroll/PayrollManagement.tsx`** -- Add History tab, PDF export, Excel export, delete functionality, bank details, copy previous month, confirmation dialogs, month-over-month comparison
- Possibly extract into helper files if the component exceeds ~1500 lines:
  - `src/pages/payroll/components/PayrollHistory.tsx`
  - `src/pages/payroll/utils/payrollExport.ts`

