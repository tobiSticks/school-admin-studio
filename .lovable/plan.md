

## Promotion Module -- Current State Analysis

The existing module is a **mock-data prototype** with significant limitations:

- **No database integration** -- all 30 students are hardcoded in `mockStudents.ts` with fake names and random scores
- **Single grade level only** -- hardcoded to "JSS 3" with 3 classes (A, B, C)
- **No persistence** -- promotions reset on page refresh; all state is in-memory `useState`
- **No connection to enrolled students** -- doesn't read from the `enrolled_students` table at all
- **No academic year/term context** -- no concept of sessions or terms
- **Mock staff identity** -- hardcoded "Jane Doe" instead of using the authenticated user
- **GradesView navigates to `/grades`** with a "Back to Dashboard" going to `/` instead of `/promotion`
- **No promotion history or audit trail**

## Plan

### 1. Create database tables

**`promotion_sessions`** -- Represents an academic year promotion cycle:
- `id`, `school_id`, `academic_year` (e.g. "2025/2026"), `term` (e.g. "3rd Term"), `status` (draft/active/completed/locked), `created_by`, `created_at`, `updated_at`
- Promotion criteria fields: `min_academic_score`, `min_attendance_percentage`, `min_behavioral_score`
- Unique constraint on `(school_id, academic_year)`

**`promotion_records`** -- Per-student promotion decisions:
- `id`, `session_id` (FK to promotion_sessions), `school_id`, `student_id` (FK to enrolled_students), `student_name`, `current_class`, `promoted_to_class`, `academic_score`, `attendance_percentage`, `behavioral_score`, `promotion_status` (not_promoted/promoted/conditional/reversed), `promotion_method` (manual/automatic), `teacher_recommendation`, `reason`, `promoted_by` (user_id), `promoted_by_name`, `promoted_at`, `reversed_by`, `reversed_at`, `created_at`, `updated_at`
- Unique constraint on `(session_id, student_id)`

**`class_promotion_map`** -- Defines the class progression hierarchy:
- `id`, `school_id`, `from_class`, `to_class`, `order_index`
- E.g. "JSS 1" -> "JSS 2", "JSS 2" -> "JSS 3", "SS 1" -> "SS 2", etc.

RLS policies: super admins full access, school admins full CRUD, school members can view.

### 2. Rebuild the Promotion page with tabs

Replace the current single-page mock layout with a tabbed interface:

**Tab 1 -- Dashboard/Overview**:
- Summary cards: Total students, Promoted, Conditional, Not Promoted, Promotion Rate
- Active promotion session selector (academic year dropdown)
- Class-by-class promotion progress bars
- Quick stats chart using recharts

**Tab 2 -- Promote Students**:
- Class selector dropdown (populated from `enrolled_students` distinct `class_sought` values)
- Table of students in selected class with scores, attendance, behavior
- Checkboxes for multi-select
- **"Auto-Promote"** button: applies criteria rules to all students in the class, marks eligible as promoted, ineligible as conditional or not_promoted
- **"Promote Selected"** button: manually promote checked students with confirmation dialog
- **"Promote Entire Class"** bulk action
- Each row has individual Promote/Reverse action buttons
- Status badges and filters (All/Promoted/Conditional/Not Promoted)

**Tab 3 -- Class Map**:
- Configure class progression (from -> to) for the school
- Add/edit/delete class mappings
- Visual flow diagram showing the promotion path

**Tab 4 -- History & Audit**:
- List of all promotion sessions with status
- Expandable rows showing per-student decisions
- Filter by academic year, class, status
- Export to PDF/Excel

### 3. Core promotion logic

- **Automatic promotion**: Query all students in a class, compare scores against session criteria, bulk-insert promotion_records with status based on pass/fail
- **Manual promotion**: Admin selects individual students and overrides status with a reason
- **Reversal**: Sets status back to not_promoted, records who reversed and when
- **Lock session**: Once finalized, prevent further changes (status = "locked")
- All actions use the authenticated user's identity from the session

### 4. Data integration

- Fetch students from `enrolled_students` table filtered by `school_id`
- Use `class_sought` field as the student's current class
- Pull the authenticated user's name from `profiles` for audit fields
- Class list derived dynamically from enrolled students + class_promotion_map

### 5. Files to create/modify

- **Migration SQL**: Create `promotion_sessions`, `promotion_records`, `class_promotion_map` tables with RLS
- **`src/modules/promotion/pages/Index.tsx`**: Complete rewrite -- tabbed layout with DB integration
- **`src/modules/promotion/pages/GradesView.tsx`**: Update navigation links
- **`src/modules/promotion/types/student.ts`**: Update types to match new DB schema
- **`src/modules/promotion/components/`**: New components for PromotionTable, ClassMapEditor, PromotionHistory, SessionSelector
- **Delete**: `src/modules/promotion/data/mockStudents.ts` (no longer needed)

### 6. Scope boundaries

- Does NOT modify `enrolled_students` table structure (reads only)
- Does NOT auto-update student class assignments (that would be a separate "class reassignment" step after promotion is locked)
- Promotion criteria are per-session, configurable by the admin

