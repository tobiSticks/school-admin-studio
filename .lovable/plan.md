

## Lesson Planning -- Remaining Gaps

### Problem
The Dashboard only has a "Create Lesson Plan" button. There's no quick way to create **Curriculum Topics** or jump to the **Weekly Planner** with a specific action. Users must navigate to the Curriculum sub-page first to add topics. The quick-link cards at the bottom are helpful but passive.

Additionally, `Index.tsx` is still the default blank "Welcome to Your Blank App" page (likely unused but should be cleaned up).

### Plan

#### 1. Add "Add Curriculum Topic" quick action to Dashboard
- Add a second button next to "Create Lesson Plan" that says "Add Topic" and links to `/academic/lesson-planning/curriculum` (or opens the same topic creation dialog inline)
- Better approach: add a quick-actions row below stats with "Create Lesson Plan", "Add Curriculum Topic", and "View Weekly Planner" as prominent action buttons

#### 2. Enhance the quick-link cards with action buttons
- Each of the 3 quick-link cards (Lesson Plans, Scheme of Work, Weekly Planner) should show a count summary AND a direct "Create" / "Add" action button, not just navigation

#### 3. Clean up `Index.tsx`
- Replace the blank boilerplate page with either a redirect to Dashboard or remove it if routing doesn't use it

#### 4. Add "Create Lesson Plan" deep-link from Dashboard
- The existing "Create Lesson Plan" button navigates to the lesson plans list page, not directly to the create form. This is an extra click. Consider linking directly to the create flow.

### Files to modify
- **`Dashboard.tsx`**: Add "Add Curriculum Topic" button, enhance quick-link cards with action descriptions and counts, add direct create actions
- **`Index.tsx`**: Replace with redirect to Dashboard or a proper landing

### No database changes required.

