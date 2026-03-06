

## Staff Management Module -- Deep Research & Improvement Plan

### Current State

The Staff Management module (`/admin/staff-management`) is entirely mock-data with 4 hardcoded Western-named staff members. No database integration, no leave system, no Nigerian context. All four tabs (Directory, Activity Log, Chat History, Departments) use in-memory arrays that reset on refresh.

The HR Portal has a separate mock leave system but its approve/reject buttons are non-functional. Neither module connects to the existing `staff_profiles` or `departments` tables in the database.

### Plan

#### 1. Database: Create `leave_requests` table

New table with columns:
- `id`, `school_id`, `user_id` (staff requesting), `staff_name`, `employee_id`
- `leave_type` (annual, sick, maternity, paternity, study, compassionate, emergency, casual)
- `start_date`, `end_date`, `days_requested`
- `reason`, `supporting_document_url`
- `status` (pending, approved, rejected, cancelled)
- `reviewed_by` (user_id), `reviewed_by_name`, `reviewed_at`, `review_comment`
- `created_at`, `updated_at`

RLS: school admins full CRUD, school members can insert own + view own, super admins full access.

#### 2. Rebuild Staff Directory tab (database-backed)

- Query `staff_profiles` joined with `profiles` for the current school
- Display Nigerian-context cards: name, designation, department, staff ID, phone, employment type
- Search/filter by name, department, designation
- Click to expand full profile (qualifications, bank details masked, next-of-kin)
- Summary cards: Total Staff, Active, On Leave, Departments

#### 3. New Leave Management tab (replaces Chat History)

Replace the non-functional Chat History tab with a **Leave Management** tab:

- **Submit Leave Request**: Form with leave type dropdown, date range picker, reason, optional file upload
- **Pending Requests Table**: All pending leave requests with Approve/Reject action buttons
- **Approval Dialog**: Confirmation with optional review comment before approving or rejecting
- **Leave History**: Filterable table of all past requests with status badges
- **Leave Balance Cards**: Show summary -- Total Requests, Approved, Rejected, Currently On Leave
- **Nigerian leave types**: Annual (21 days), Sick, Maternity (12 weeks), Paternity, Study, Compassionate, Emergency, Casual

#### 4. Rebuild Activity Log tab (database-backed)

- Query `user_activity_logs` table filtered by school_id
- Display real login, edit, and system actions with timestamps
- Filter by staff member, action type, date range

#### 5. Rebuild Departments tab (database-backed)

- Query existing `departments` and `department_members` tables
- Show department cards with HOD, member count, and staff list
- No CRUD here (managed in the Departments module) -- read-only view

#### 6. Files to create/modify

- **Migration SQL**: Create `leave_requests` table with RLS
- **`src/modules/administratives/staff-management/components/StaffDirectory.tsx`**: Rewrite to query `staff_profiles`
- **`src/modules/administratives/staff-management/components/LeaveManagement.tsx`**: New component replacing ChatHistory
- **`src/modules/administratives/staff-management/components/ActivityLog.tsx`**: Rewrite to query `user_activity_logs`
- **`src/modules/administratives/staff-management/components/DepartmentView.tsx`**: Rewrite to query `departments` + `department_members`
- **`src/modules/administratives/staff-management/pages/Index.tsx`**: Update tabs (replace Chat History with Leave Management)
- **Delete**: `src/modules/administratives/staff-management/components/ChatHistory.tsx`

