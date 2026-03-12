

## Rebuild Google Classroom Module

### Current State

The entire module is **mock-data only** -- fake OAuth, hardcoded courses/students/submissions in `mockData.ts`, localStorage persistence. No database tables, no real Google integration. 7 components, 1 context, 1 mock data file.

### What Needs to Change

Since this app cannot actually connect to Google's OAuth/API from a Lovable frontend (no backend proxy for Google Classroom API), the rebuild will focus on making the module a **database-persisted classroom management system** that mirrors Google Classroom's structure -- courses, coursework, submissions, announcements, materials, students, grades -- all stored in the database with proper RLS, tied to the school context.

### Plan

#### 1. Database Migration -- 6 Tables

**`gc_courses`**: id, school_id, user_id, name, section, description, room, course_state (active/archived), enrollment_code, student_count, teacher_count, created_at, updated_at

**`gc_coursework`**: id, school_id, course_id (FK), title, description, state (published/draft/deleted), work_type (assignment/quiz/question), max_points, due_date, due_time, created_at, updated_at

**`gc_announcements`**: id, school_id, course_id (FK), text, state (published/draft/deleted), creator_user_id, created_at, updated_at

**`gc_materials`**: id, school_id, course_id (FK), title, description, material_type (file/link/video), material_url, state (published/draft/deleted), created_at, updated_at

**`gc_students`**: id, school_id, course_id (FK), student_name, student_email, created_at

**`gc_submissions`**: id, school_id, course_id (FK), coursework_id (FK), student_id (FK), state (new/turned_in/returned/graded), is_late, assigned_grade, feedback, submitted_at, graded_at, created_at, updated_at

RLS: All tables use `user_belongs_to_school()` for SELECT and `is_school_admin()` for mutations. Enable realtime on `gc_submissions`.

#### 2. Database Hook: `useGoogleClassroomDB.ts`

- Fetch all classroom data for current school
- Full CRUD for courses, coursework, announcements, materials, students, submissions
- Auto-generate enrollment codes
- Grade submission with feedback
- Bulk grade support
- Statistics computation from DB data

#### 3. Redesigned UI -- 6 Tabs on Main Page

Replace the current 2-tab layout (Classes + Sync) with a richer dashboard:

**Dashboard Tab**: Overview cards (total courses, students, pending submissions, recent activity feed)

**Classes Tab**: Existing class list + create/archive, wired to DB. Click into CourseDetail.

**Assignments Tab**: Cross-course view of all coursework. Filter by course, status, due date. Quick-create.

**Submissions Tab**: Cross-course view of all submissions. Filter by course, student, grading status. Bulk grade. Download grades as Excel.

**Announcements Tab**: Cross-course announcements timeline. Post to specific or all courses.

**Reports Tab**: Grade distribution charts (recharts), course-level analytics, submission rates, export to Excel.

#### 4. Enhanced CourseDetail

- Add Grades sub-tab showing grade book grid per assignment
- Add bulk student invite (paste emails)
- Add topic management
- Delete course option

#### 5. Grade Export

Using `xlsx`: export grade book per course or across all courses as Excel spreadsheet.

#### 6. Remove Mock Data

Delete `data/mockData.ts`. Remove localStorage persistence. Context delegates entirely to `useGoogleClassroomDB`.

### Files to Create
- Database migration SQL (6 tables + RLS + realtime)
- `hooks/useGoogleClassroomDB.ts`
- `components/DashboardOverview.tsx`
- `components/SubmissionsManager.tsx`
- `components/ReportsView.tsx`
- `components/GradeBookView.tsx`
- `components/StudentInviteDialog.tsx`

### Files to Modify
- `contexts/GoogleClassroomContext.tsx` -- Gut mock data, delegate to DB hook
- `pages/Index.tsx` -- 6-tab layout with dashboard
- `components/ClassList.tsx` -- Wire to DB
- `components/CourseDetail.tsx` -- Add grades tab, delete course, student invite
- `components/CourseworkManager.tsx` -- Wire to DB, add due date picker
- `components/AnnouncementManager.tsx` -- Wire to DB
- `components/MaterialsManager.tsx` -- Wire to DB
- `components/GoogleAuth.tsx` -- Replace fake OAuth with school connection status display
- `components/SyncManager.tsx` -- Remove or repurpose as Reports tab
- `types/index.ts` -- Simplify types to match DB schema

### Files to Delete
- `data/mockData.ts`

