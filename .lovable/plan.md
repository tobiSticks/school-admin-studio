

## Hostel/Boarding Module -- Rebuild for Nigerian Schools

### Current State

The module is **entirely mock-data driven**. All blocks, rooms, students, maintenance requests, and inventory are stored in React state from hardcoded mock data in `mockData.ts`. Nothing persists to database. The UI has 5 tabs (Blocks, Rooms, Students, Maintenance, Inventory) with basic CRUD dialogs.

### Key Gaps

1. **No database** -- all data lost on refresh
2. **No visitor log management** -- `VisitorLog` type exists but is unused; Nigerian boarding schools must track visitors strictly
3. **No leave/exeat system** -- students must request permission to leave campus, a core Nigerian boarding school feature
4. **No roll call/attendance** -- no way to track daily hostel attendance (morning/night)
5. **No disciplinary records** -- hostel wardens need to log student infractions
6. **No meal management** -- no tracking of meal plans or dining schedules
7. **No term/session awareness** -- no academic term context for boarding records
8. **No bed-level view** -- rooms show beds but no visual bed map or quick-assign
9. **No Excel export** -- wardens and admins need exportable reports
10. **No delete operations** -- only add/update, no delete for blocks, rooms, students, maintenance, inventory
11. **Build error** -- `AdminWalletManagement.tsx` has mismatched `handleAddFunds` signature (3 params vs 4 expected)

### Plan

#### 0. Fix Build Error (AdminWalletManagement)
Update `handleAddFunds` in `AdminWalletManagement.tsx` to accept 4 parameters: `(walletId, userId, amount, reason)` matching `AdminAddFundsDialog`'s expected signature.

#### 1. Database Migration -- 7 Tables

**`hostel_blocks`**: id, school_id, name, code, gender, floors, total_rooms, capacity, matron_name, patron_name, description, facilities (jsonb), status (active/inactive), created_by, created_at, updated_at

**`hostel_rooms`**: id, school_id, block_id (FK), room_number, floor, capacity, status (available/occupied/maintenance/reserved), type (standard/deluxe/suite), facilities (jsonb), fee_per_term, created_at, updated_at

**`hostel_beds`**: id, school_id, room_id (FK), bed_number, status (available/occupied/maintenance), student_id, student_name, assigned_date, created_at

**`hostel_students`**: id, school_id, student_user_id, student_id_number, name, class, gender, block_id, room_id, bed_id, guardian_name, guardian_phone, check_in_date, check_out_date, medical_info, emergency_contact, payment_status, fee_amount, amount_paid, balance, term, academic_session, status (active/checked_out/suspended), created_at, updated_at

**`hostel_maintenance`**: id, school_id, block_id, room_id, category, title, description, priority, status, reported_by, reported_date, assigned_to, completed_date, estimated_cost, actual_cost, notes, created_at

**`hostel_inventory`**: id, school_id, item_name, category, quantity, min_quantity, block_id, location, condition, last_updated, created_at

**`hostel_visitor_logs`**: id, school_id, student_id, student_name, visitor_name, relationship, visitor_phone, visitor_id_number, check_in_time, check_out_time, purpose, items_brought, authorized_by, block_id, created_at

**`hostel_leave_requests`**: id, school_id, student_id, student_name, student_class, block_name, leave_type (exeat/weekend/holiday/medical/emergency), reason, destination, departure_date, return_date, actual_return_date, guardian_phone, status (pending/approved/rejected/returned/overdue), approved_by, approved_at, rejection_reason, created_at

**`hostel_roll_calls`**: id, school_id, block_id, roll_call_type (morning/night/special), date, conducted_by, total_expected, total_present, total_absent, absentees (jsonb), notes, created_at

**`hostel_disciplinary`**: id, school_id, student_id, student_name, student_class, block_name, offence_type (minor/major/critical), offence, description, action_taken, reported_by, incident_date, status (open/resolved/escalated), resolved_by, resolved_at, created_at

RLS: All tables use `user_belongs_to_school()` for SELECT, `is_school_admin()` for INSERT/UPDATE/DELETE, `is_super_admin()` for ALL.

#### 2. Hook: `useHostelDB.ts`

Replace mock context with database-backed hook:
- Fetch all hostel data for the school
- Full CRUD for all entities including delete
- Auto-compute statistics from DB data
- Occupancy tracking updates when students are assigned/removed

#### 3. New Tabs & Features

Add 4 new tabs to the existing 5:

**Visitor Log Tab**: Log visitors with name, phone, ID number, relationship, purpose, items brought. Check-in/check-out tracking. Print visitor pass.

**Leave/Exeat Tab**: Students request leave. Types: Exeat (day), Weekend, Holiday, Medical, Emergency. Approval workflow. Track returns. Flag overdue returns.

**Roll Call Tab**: Morning and night roll calls per block. Mark present/absent. View attendance history. Flag students absent multiple times.

**Discipline Tab**: Log infractions by category (minor/major/critical). Track actions taken. Resolution status.

#### 4. Enhanced Existing Tabs

**Students Tab**: Add term/session filter. Add check-out action. Add Excel export. Show leave status. Delete student assignment.

**Blocks Tab**: Add delete block. Show occupancy bar chart per block.

**Rooms Tab**: Add bed-level quick assign/unassign. Add delete room.

**Maintenance Tab**: Add delete request. Add date filter.

**Inventory Tab**: Add delete item. Add Excel export.

#### 5. Excel Export

Add export functionality for: student list, visitor logs, roll call records, disciplinary records -- using `xlsx` library.

### Files to Create
- `supabase/migrations/xxx_hostel_tables.sql`
- `src/modules/finance & administration modules/hostel-boarding-module/hooks/useHostelDB.ts`
- `src/modules/finance & administration modules/hostel-boarding-module/components/VisitorLogDialog.tsx`
- `src/modules/finance & administration modules/hostel-boarding-module/components/LeaveRequestDialog.tsx`
- `src/modules/finance & administration modules/hostel-boarding-module/components/RollCallDialog.tsx`
- `src/modules/finance & administration modules/hostel-boarding-module/components/DisciplinaryDialog.tsx`

### Files to Modify
- `AdminWalletManagement.tsx` -- Fix build error (handleAddFunds signature)
- `HostelContext.tsx` -- Gut mock data, delegate to `useHostelDB`
- `Index.tsx` (hostel pages) -- Add 4 new tabs, wire all tabs to DB, add delete actions, add Excel export
- `types/index.ts` -- Add new types for visitor logs, leave requests, roll calls, disciplinary
- `BlockDialog.tsx`, `RoomDialog.tsx`, `StudentDialog.tsx`, `MaintenanceDialog.tsx`, `InventoryDialog.tsx` -- Wire to DB

