

## Lesson Planning & Curriculum -- Improvements Plan

### Issues Found

1. **No back navigation on sub-pages**: The Lesson Plans, Curriculum, and Weekly Planner pages have no "Back to Dashboard" button. Users get stuck in sub-modules with no easy way to return to the Lesson Planning dashboard.

2. **No PDF/Print export for lesson plans**: Teachers need to print lesson notes in the standard Nigerian format. There is no export capability on `LessonPlanView`.

3. **No duplicate/clone lesson plan**: Teachers often reuse lesson plans across terms or weeks with minor modifications. No "Duplicate" action exists.

4. **No date field on lesson plans**: Nigerian lesson notes require a specific lesson date. The form only has term/week but no actual date picker.

5. **No breadcrumb navigation**: Sub-pages don't show where the user is within the module hierarchy.

6. **Curriculum page has no back button**: Same navigation issue as Lesson Plans.

7. **Weekly Planner has no back button**: Same issue.

8. **LessonPlanForm has no validation feedback**: Required fields (title, subject, class_level, topic) can be submitted empty with no visible error messages.

### Plan

#### 1. Add back navigation + breadcrumbs to all sub-pages
- Add a consistent header to `LessonPlans.tsx`, `Curriculum.tsx`, and `WeeklyPlanner.tsx` with an `ArrowLeft` back button linking to `/academic/lesson-planning`
- Use a simple breadcrumb trail: "Lesson Planning > Lesson Plans" etc.

#### 2. Add PDF export to LessonPlanView
- Add a "Print / Download PDF" button using `jspdf` + `jspdf-autotable`
- Format as a standard Nigerian lesson note: school header, class info grid, objectives list, presentation table (Teacher vs Learner columns), evaluation, assignment
- Also add a browser print button (`window.print()`)

#### 3. Add duplicate lesson plan action
- Add a "Duplicate" button on each plan card in `LessonPlans.tsx`
- Calls `createPlan` with the existing plan's data (minus id/status/dates), saving as draft

#### 4. Add lesson date field
- Add a `lesson_date` column to `lesson_plans` table via migration
- Add a date picker to `LessonPlanForm.tsx`
- Display the date in `LessonPlanView.tsx` and plan cards

#### 5. Add form validation
- Validate required fields (title, subject, class_level, topic) before submission
- Show inline error styling on empty required fields

#### Files to modify
- **Migration SQL**: Add `lesson_date` column to `lesson_plans`
- **`LessonPlans.tsx`**: Add back button, breadcrumb, duplicate action
- **`Curriculum.tsx`**: Add back button, breadcrumb
- **`WeeklyPlanner.tsx`**: Add back button, breadcrumb
- **`LessonPlanView.tsx`**: Add PDF export button, print button, show lesson_date
- **`LessonPlanForm.tsx`**: Add lesson_date picker, form validation
- **`useLessonPlans.ts`**: Add `lesson_date` to types and form data, add `duplicatePlan` function

