

## Assignments Module -- Rebuild for Nigerian Schools

### Current State

The module is **entirely mock-data driven** with no database persistence. All assignments, submissions, and grading are stored in React state via `AssignmentContext.tsx` with hardcoded mock data. The UI components (create, attempt, grade, review) are functional but nothing persists.

Key gaps for Nigerian schools:

1. **No database** -- everything lost on refresh
2. **No Nigerian curriculum alignment** -- no term/session, no class arm structure (JSS1-SS3)
3. **No file attachment support** -- Nigerian homework often requires diagrams, handwritten work photos
4. **No bulk assignment** -- teachers can't assign to multiple classes at once
5. **No late submission handling** -- Nigerian schools commonly deduct marks for late work
6. **No auto-grading for objectives** -- teacher must manually grade even A-E questions
7. **No parent visibility** -- parents can't see their child's homework status
8. **No assignment categories** -- no distinction between homework, classwork, test, project
9. **No marks-over-total scoring** -- uses percentage only, Nigerian schools use raw marks (e.g., 15/20)

### Plan

#### 1. Database Migration

Create 3 tables:

**`assignments`**: id, school_id, title, description, subject, class_level, class_arm, teacher_id, teacher_name, due_date, duration_minutes, total_marks, category (homework/classwork/test/project), term, academic_session, allow_late_submission, late_penalty_percent, status (draft/published/closed), attachment_urls (jsonb), instructions, created_by, created_at, updated_at

**`assignment_questions`**: id, assignment_id, school_id, question_number, question_type (objective/theory/fill_in_gap), question_text, option_a-option_e, correct_answer, marks, created_at

**`assignment_submissions`**: id, assignment_id, school_id, student_id, student_name, student_class, answers (jsonb), started_at, submitted_at, is_late, auto_score (for objectives), manual_score (for theory), total_score, feedback, status (not_started/in_progress/submitted/auto_submitted/graded), graded_by, graded_at, attachment_urls (jsonb), created_at

Permissive RLS policies:
- SELECT: `user_belongs_to_school`
- INSERT assignments: `is_school_admin` or teacher belongs to school
- INSERT submissions: student belongs to school
- UPDATE/DELETE: school admin or creator

#### 2. Hook: `useAssignments.ts`

Replace mock context with a real database hook:
- `useAssignments(schoolId)` -- fetch all assignments
- `useCreateAssignment` -- insert with questions
- `useSubmitAssignment` -- student submission
- `useGradeSubmission` -- teacher grading with auto-score for objectives
- Auto-grade logic: compare objective answers to correct_answer, calculate score automatically

#### 3. Updated Components

**TeacherCreateAssignment.tsx** -- Add:
- Category selector (Homework, Classwork, Test, Project)
- Term & academic session fields
- Nigerian class structure (JSS 1 - SS 3 with arms A, B, C, D)
- Nigerian subject list (Mathematics, English, Yoruba, Igbo, Hausa, CRS/IRK, Civic Education, etc.)
- File attachment upload for reference materials
- Late submission toggle with penalty percentage
- Marks-based scoring (not just percentage)

**AssignmentAttempt.tsx** -- Add:
- File upload for theory answers (photos of handwritten work)
- Fill-in-the-gap question type
- Late submission warning banner

**TeacherSubmissionsList.tsx** -- Add:
- Auto-graded objective score shown automatically
- Only theory questions need manual grading
- Bulk grade action
- Export grades to Excel
- Late submission indicator with penalty applied

**Dashboard.tsx** -- Add:
- Filter by term, class, category, subject
- Assignment statistics by class
- Wire up to database instead of mock context

**New: AssignmentReport.tsx** -- PDF export of assignment results per class

#### 4. Storage Bucket

Create `assignment-attachments` bucket for teacher reference files and student submission photos.

### Files to Create
- `supabase/migrations/xxx_create_assignment_tables.sql`
- `src/modules/academic-modules/assignment-module/hooks/useAssignments.ts`
- `src/modules/academic-modules/assignment-module/components/AssignmentReport.tsx`

### Files to Modify
- `src/modules/academic-modules/assignment-module/contexts/AssignmentContext.tsx` -- Gut mock data, delegate to hook
- `src/modules/academic-modules/assignment-module/components/TeacherCreateAssignment.tsx` -- Nigerian fields + DB save
- `src/modules/academic-modules/assignment-module/components/AssignmentAttempt.tsx` -- File upload + fill-in-gap
- `src/modules/academic-modules/assignment-module/components/StudentAssignmentList.tsx` -- DB data
- `src/modules/academic-modules/assignment-module/components/TeacherSubmissionsList.tsx` -- Auto-grade + export
- `src/modules/academic-modules/assignment-module/components/SubmissionView.tsx` -- Enhanced review
- `src/modules/academic-modules/assignment-module/pages/Dashboard.tsx` -- Filters + DB integration
- `src/modules/academic-modules/assignment-module/types/index.ts` -- Align with DB schema

