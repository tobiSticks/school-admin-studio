

## Plan: Fix Missing `previous_class` in Type and Query

### Problem
The `previous_class` column was added to the database and is being written to in all promotion functions, but:
1. The `EnrolledStudent` TypeScript interface in `src/modules/promotion/types/student.ts` does not include `previous_class`
2. The `fetchStudents` query in `usePromotion.ts` does not select `previous_class`

These gaps mean the field is invisible to the UI and any future logic that needs it (e.g., showing "previously in X class").

### Changes

**1. `src/modules/promotion/types/student.ts`** — Add `previous_class?: string | null` to `EnrolledStudent`

**2. `src/modules/promotion/hooks/usePromotion.ts`** — Add `previous_class` to the `fetchStudents` select string (line 56)

No other files need changes. Everything else (the four promotion/reversal functions, the migration, the UI components) is correctly implemented.

