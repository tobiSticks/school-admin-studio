

## Lesson Planning & Curriculum -- Deep Research & Improvement Plan

### Current State

The module is a **completely mock-data prototype** with zero database integration:

- **Lesson Plans page**: 1 hardcoded lesson plan, in-memory `useState` for creation, edit/delete buttons are non-functional, no Nigerian curriculum structure (uses generic "Grade 5" instead of JSS/SSS), no term/week context, no approval workflow
- **Curriculum page**: 3 hardcoded topics, "Add Topic" button does nothing, no NERDC/WAEC alignment, no scheme of work structure
- **Weekly Planner**: Hardcoded to 4 mock lessons, "Add Lesson" buttons non-functional, no link to actual lesson plans
- **Dashboard**: All stats are hardcoded strings ("24", "8", "156", "87%"), recent activity is fake
- **DashboardLayout**: Has its own sidebar that conflicts with the app's main sidebar (it renders a full secondary navigation)
- **No database tables** for lesson plans or curriculum

### Plan

#### 1. Database: Create `lesson_plans` and `curriculum_topics` tables

**`lesson_plans`**:
- `id`, `school_id`, `created_by` (user_id), `created_by_name`
- `title`, `subject`, `class_level` (e.g. "JSS 1", "SS 2"), `term` (1st/2nd/3rd), `week_number`
- `topic`, `sub_topic`, `duration_minutes`
- `objectives` (text[]), `previous_knowledge`, `teaching_aids`, `teaching_methods` (text[])
- `presentation_steps` (jsonb -- array of step objects with title/content/duration)
- `evaluation` (text), `assignment` (text), `conclusion` (text)
- `status` (draft/submitted/approved/rejected), `approved_by`, `approved_by_name`, `approved_at`, `rejection_reason`
- `created_at`, `updated_at`

RLS: school admins full CRUD, school members can insert/view own + view approved ones, super admins full access.

**`curriculum_topics`**:
- `id`, `school_id`, `created_by`
- `subject`, `class_level`, `term`, `week_number`
- `topic`, `sub_topic`, `learning_objectives` (text[]), `learning_activities` (text[]), `teaching_resources` (text[]), `assessment_methods` (text[])
- `periods_required` (integer), `is_completed` (boolean), `completed_at`
- `created_at`, `updated_at`

RLS: same pattern as lesson_plans.

#### 2. Rebuild with Nigerian school structure

**Nigerian lesson plan format** (follows NERDC/FME standard):
- School name, class, subject, term, week, date, duration
- Topic & sub-topic
- Behavioural objectives (students should be able to...)
- Previous knowledge / Entry behaviour
- Teaching aids / Instructional materials
- Presentation (Step I: Introduction, Step II: Body, Step III: Evaluation, etc.)
- Teacher's activities vs Learner's activities (side-by-side)
- Evaluation questions
- Assignment / Homework
- Conclusion / Summary

**Class levels**: Creche, Nursery 1-3, Primary 1-6, JSS 1-3, SS 1-3
**Terms**: 1st Term, 2nd Term, 3rd Term
**Weeks**: Week 1-13 per term

#### 3. Rebuild pages

**Remove DashboardLayout.tsx** -- the module should use the app's main layout, not its own sidebar.

**Dashboard** (main landing at `/academic/lesson-planning`):
- Summary cards from DB: Total Plans, Approved, Pending Review, This Term's Topics
- Recent lesson plans with status badges
- Term/week progress indicator
- Quick links to create plan or view curriculum

**Lesson Plans** (`/academic/lesson-planning/lesson-plans`):
- Filterable table: by subject, class, term, week, status
- Create form following Nigerian format (objectives list, presentation steps, teacher/learner activities)
- Edit and delete with confirmation
- **Approval workflow**: Teachers submit → Admin/HOD approves or rejects with comment
- Status badges: Draft, Submitted, Approved, Rejected
- View mode showing the full formatted lesson note

**Curriculum / Scheme of Work** (`/academic/lesson-planning/curriculum`):
- Term-based scheme of work grid: Week 1-13 rows × subject columns
- CRUD for curriculum topics per subject/class/term/week
- Progress tracking: mark topics as completed
- Filter by class level, subject, term

**Weekly Planner** (`/academic/lesson-planning/weekly`):
- Pulls from `lesson_plans` table for the selected week
- Shows Monday-Friday grid with lesson slots
- Click lesson to view full plan
- Filter by class level

#### 4. Files to create/modify

- **Migration SQL**: Create `lesson_plans` and `curriculum_topics` tables with RLS
- **Delete**: `DashboardLayout.tsx` (module uses app layout)
- **Rewrite**: `Dashboard.tsx`, `LessonPlans.tsx`, `Curriculum.tsx`, `WeeklyPlanner.tsx`
- **Create**: `src/modules/academic-modules/lesson-planning&curriculum/hooks/useLessonPlans.ts` -- DB operations hook
- **Create**: `src/modules/academic-modules/lesson-planning&curriculum/hooks/useCurriculum.ts` -- DB operations hook
- **Create**: `src/modules/academic-modules/lesson-planning&curriculum/components/LessonPlanForm.tsx` -- Nigerian format form
- **Create**: `src/modules/academic-modules/lesson-planning&curriculum/components/LessonPlanView.tsx` -- Full view of a plan
- **Create**: `src/modules/academic-modules/lesson-planning&curriculum/components/ApprovalDialog.tsx` -- Approve/reject dialog
- **Create**: `src/modules/academic-modules/lesson-planning&curriculum/components/SchemeOfWork.tsx` -- Term grid component
- **Update**: `Index.tsx` and `NotFound.tsx` for proper routing

#### 5. Scope boundaries

- Does NOT create a separate subjects table (uses text field, or references existing subject module data)
- Does NOT auto-generate lesson plans (no AI generation in this phase)
- Approval is simple admin/HOD approve/reject, not multi-level workflow
- Curriculum is school-managed, not a centralized NERDC database

