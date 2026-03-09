

## Assignments Module -- Improvements Plan

### Analysis Summary

The auto-submit and late submission features both exist and work at the timer level. However, there are significant gaps that would hurt real-world usage in Nigerian schools.

### Issues Found

1. **No auto-save of answers** -- If a student's browser crashes or they lose power (common in Nigeria), all in-progress answers are lost. Only final submission writes to DB.
2. **No server-side auto-submit** -- If a student closes the browser before the timer expires, the assignment stays "in_progress" forever. No mechanism to auto-submit expired attempts.
3. **"Save & Exit" doesn't save to DB** -- The button exists but doesn't persist answers; it just navigates back.
4. **Fill-in-the-gap not auto-graded** -- Only objectives are auto-graded. Fill-in-gap questions have a `correct_answer` field but are not compared.
5. **No edit/delete assignment for teachers** -- Teachers cannot edit a draft or delete an assignment.
6. **No close/reopen assignment** -- No way to close an assignment after the due date or reopen it.
7. **No duplicate assignment** -- Teachers often reuse assignments across class arms (e.g., JSS 2A, 2B, 2C).
8. **No Excel export of grades** -- Teachers need to export grades for record-keeping.
9. **No confirmation before starting** -- Clicking "Start" immediately creates submission and starts timer. Students should see instructions and confirm.
10. **No search in assignment lists** -- Both teacher and student views lack text search.

### Plan

#### 1. Auto-Save Answers (periodic + on exit)
- Save answers to DB every 30 seconds while student is working
- Save on "Save & Exit" button click
- Restore answers from DB when student returns to an in-progress assignment (already partially done via submission.answers)
- Add `useEffect` interval in `AssignmentAttempt.tsx`

#### 2. Server-Side Auto-Submit for Expired Attempts
- Add a database function `auto_submit_expired_assignments()` that finds all `in_progress` submissions where `started_at + duration > now()` and marks them as `auto_submitted`
- Call this function on page load in the Dashboard so expired submissions get cleaned up
- Also check in `StudentAssignmentList` -- if a submission is `in_progress` but timer has expired, auto-submit it client-side

#### 3. Fix "Save & Exit" to Actually Save
- Update to persist current answers to DB before navigating back

#### 4. Auto-Grade Fill-in-the-Gap
- Add case-insensitive comparison for fill-in-gap answers in `submitAssignment()`

#### 5. Teacher Assignment Management
- Add edit assignment (draft only)
- Add delete assignment (with confirmation)
- Add close/reopen assignment status toggle
- Add duplicate assignment action

#### 6. Pre-Start Confirmation Dialog
- Show assignment details, instructions, duration, and question count before starting
- Student must click "Begin" to start the timer

#### 7. Excel Export of Grades
- Add export button in `TeacherSubmissionsList` using `xlsx` library (already installed)
- Export: Student Name, Class, Score, Status, Late, Submitted At

#### 8. Search in Assignment Lists
- Add search input to filter assignments by title in both teacher and student views

### Files to Modify
- `AssignmentAttempt.tsx` -- Auto-save interval, fix Save & Exit
- `useAssignments.ts` -- Add `saveAnswers()`, `autoSubmitExpired()`, fill-in-gap grading, delete/update/duplicate functions
- `Dashboard.tsx` -- Call auto-submit on load, add search, add edit/delete/duplicate/close actions
- `StudentAssignmentList.tsx` -- Pre-start confirmation dialog, search, handle expired in-progress
- `TeacherSubmissionsList.tsx` -- Excel export button
- `TeacherCreateAssignment.tsx` -- Support edit mode (receive existing assignment data)

### Database Changes
- Add a database function `auto_submit_expired_assignments(school_id)` via migration

