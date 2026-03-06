

## Promotion Module -- Gap Analysis and Improvement Plan

### What works now
- Session creation with configurable criteria
- Auto-promote a class (generates records with random scores since no grades table exists)
- Manual promote individual students (promote button per row)
- Promote selected (multi-select checkboxes + bulk promote)
- Reverse individual promotions (reverse button per row)
- Class map configuration with default Nigerian school structure
- Dashboard with summary cards and bar chart
- History tab with expandable session records
- Session locking

### Issues and gaps found

**1. No "Promote Entire Class" without random scores**
Auto-promote currently generates random scores for demo purposes (lines 115-116 in usePromotion.ts). There is no way to promote an entire class directly as "promoted" without fake score generation. A "Promote All in Class" action that simply marks everyone as promoted (manual method) is missing.

**2. No confirmation dialog for individual reverse**
Reversing a promotion happens with a single click -- no confirmation. This is dangerous for accidental clicks.

**3. No way to mark student as "conditional" from the table**
The individual action buttons only show "Promote" (checkmark). There is no button to mark a student as "conditional" from the table row -- only "promoted" is available via the icon button.

**4. History tab doesn't show "reversed" status badge**
The PromotionHistory component only renders badges for promoted, conditional, and not_promoted -- missing the "reversed" status.

**5. No export capability**
No PDF or Excel export of promotion records for printing or record-keeping.

**6. No summary counts in Promote Students tab**
No quick count bar showing how many are promoted/conditional/pending in the current class view.

**7. Session status management is incomplete**
Sessions can only be locked. There is no way to mark a session as "completed" before locking, and draft sessions cannot be activated.

## Plan

### 1. Add "Promote Entire Class" bulk action
- Add a button alongside "Auto-Promote Class" that promotes ALL students in the selected class as "promoted" (manual method) without requiring scores
- Uses the class map to determine the destination class
- Inserts records for students without existing records and updates existing not_promoted/conditional records

### 2. Add conditional promotion option per student
- Add a second action button (warning-colored) on each student row to mark as "conditional"
- Both promote and conditional buttons visible when student is not yet promoted

### 3. Add confirmation dialog for reversal
- Wrap the reverse button action in an AlertDialog confirming the student name and action

### 4. Add class-level summary bar
- Show a small stats bar above the table: "12 students: 8 promoted, 2 conditional, 2 pending"

### 5. Fix History tab reversed status
- Add a "Reversed" badge case in PromotionHistory component

### 6. Add PDF/Excel export
- Add export buttons to the Promote Students tab header
- PDF export using jspdf + jspdf-autotable for the current class promotion list
- Excel export using xlsx for the full session records

### 7. Files to modify
- **`src/modules/promotion/hooks/usePromotion.ts`** -- Add `promoteEntireClass` function
- **`src/modules/promotion/components/PromotionTable.tsx`** -- Add conditional button, reversal confirmation dialog, "Promote Entire Class" button, summary bar, export buttons
- **`src/modules/promotion/components/PromotionHistory.tsx`** -- Add reversed badge
- **`src/modules/promotion/pages/Index.tsx`** -- Wire new `promoteEntireClass` function

