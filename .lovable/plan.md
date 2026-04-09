

## Plan: Make Promotion Fully Functional

### Problem
The promotion module UI and database tables exist and are correctly wired, but promotion only **records decisions** in the `promotion_records` table — it never actually updates the student's `class_sought` field in `enrolled_students`. After promoting a student, they stay in their old class. Additionally, there is no `previous_class` column to track where a student came from before promotion.

### Changes

**1. Database Migration — Add `previous_class` column and allow class updates**
- Add `previous_class` (text, nullable) column to `enrolled_students` to preserve history
- This enables reversal: when a promotion is reversed, restore `class_sought` from `previous_class`

**2. Update `usePromotion.ts` — Apply promotions to `enrolled_students`**

In three places where promotion status is set to `'promoted'`, also update the student's actual class:

- **`promoteStudent()`**: After setting `promotion_status = 'promoted'` in `promotion_records`, also run:
  ```sql
  UPDATE enrolled_students 
  SET previous_class = class_sought, class_sought = <next_class> 
  WHERE id = <student_id>
  ```

- **`promoteEntireClass()`**: After batch-promoting all students in a class, update all their `class_sought` values to the next class.

- **`autoPromoteClass()`**: For students whose auto-evaluation yields `'promoted'`, update their `class_sought`.

- **`reversePromotion()`**: When reversing, restore `class_sought` from `previous_class`:
  ```sql
  UPDATE enrolled_students 
  SET class_sought = previous_class, previous_class = NULL 
  WHERE id = <student_id>
  ```

- After each promotion/reversal, call `fetchStudents()` to refresh the local student list so the UI reflects the new class assignments immediately.

**3. No other file changes needed**
The `PromotionTable`, `PromotionDashboard`, `SessionSelector`, `ClassMapEditor`, and `PromotionHistory` components are already complete. The routing at `/promotion` is already in `App.tsx`. RLS policies on all three promotion tables are already configured for school admins and super admins.

### Summary of What Will Work After This
- Create a promotion session with criteria thresholds
- Configure class map (e.g., Primary 1 → Primary 2) in the Class Map tab
- Go to "Promote Students" tab, select a class
- Promote individual students (green checkmark button), mark as conditional, or reverse
- "Promote Entire Class" button promotes all students regardless of scores
- "Auto-Promote Class" evaluates against session criteria automatically
- **Students actually move to their new class** in the database after promotion
- Reversals restore students to their previous class
- Export to PDF/Excel works for any class view

