

## Lesson Planning & Curriculum -- Remaining Features

### What's already solid
The module has database-backed CRUD, Nigerian format lesson notes, approval workflow, PDF export, breadcrumbs, duplicate, date picker, validation, scheme of work with 13-week grid, and weekly planner. Core functionality is complete.

### Remaining gaps to address

#### 1. Dashboard lacks "Rejected Plans" stat and filter by term
The dashboard shows Total, Approved, Pending, Topics -- but doesn't show **Rejected** count (teachers need to see how many plans need rework). Also, there's no term filter on the dashboard, so stats mix all terms together.

#### 2. No "Resubmit" action for rejected plans
When a plan is rejected, teachers can edit it (draft/rejected status), but the edit form doesn't clearly show the rejection reason so the teacher knows what to fix. The rejection reason should be displayed at the top of the edit form.

#### 3. Scheme of Work has no Excel/CSV export
Teachers and HODs frequently need to print or share the full scheme of work for a subject/class/term. No export option exists on the Curriculum page.

#### 4. No link from Curriculum topic to related Lesson Plans
When viewing a week's curriculum topic, there's no way to see which lesson plans cover that topic. A "View linked plans" action would connect the two sections.

#### 5. Weekly Planner doesn't link to "Create Lesson Plan" for empty weeks
If a teacher sees an empty week, there's no quick "Create plan for this week" button that pre-fills the week/term.

#### 6. No "My Plans" vs "All Plans" toggle
Teachers see all school plans. There should be a quick toggle to filter "My Plans Only" vs "All Plans" on the Lesson Plans page.

### Plan

#### Changes to `Dashboard.tsx`
- Add "Rejected" stat card (count of rejected plans)
- Add term filter dropdown to scope all dashboard stats to a selected term
- Add "Draft" stat too (so teacher sees: Total | Draft | Pending | Approved | Rejected)

#### Changes to `LessonPlans.tsx`
- Add "My Plans" toggle button next to the search bar that filters by `created_by === user.id`
- Show rejection reason banner when viewing the list card of a rejected plan

#### Changes to `LessonPlanForm.tsx`
- When editing a rejected plan, show the rejection reason and reviewer name at the top of the form in a warning banner so the teacher knows what to fix

#### Changes to `WeeklyPlanner.tsx`
- Add a "Create Plan" button on each empty week card that links to the create form with week_number and term pre-filled (pass via URL params or state)

#### Changes to `Curriculum.tsx` / `SchemeOfWork.tsx`
- Add an "Export" button that exports the filtered scheme of work to Excel using the `xlsx` library (already installed)
- On each topic row, add a small "Plans" link/count showing how many lesson plans exist for that subject+class+term+week

#### Changes to `useLessonPlans.ts`
- No schema changes needed -- all data is already available

### Files to modify
- `Dashboard.tsx` -- term filter, additional stat cards
- `LessonPlans.tsx` -- "My Plans" toggle
- `LessonPlanForm.tsx` -- rejection reason banner for rejected plans
- `WeeklyPlanner.tsx` -- "Create Plan" button with pre-filled params
- `SchemeOfWork.tsx` -- Excel export, linked plans count
- `Curriculum.tsx` -- pass plans data to SchemeOfWork

No database changes required.

