

## BrainGenie AI -- Rebuild for Nigerian Examination Standards

### Current State

The module is a single 1,179-line file (`src/pages/BrainGenieAI.tsx`) that **fakes** question generation using string heuristics -- no actual AI is called. It supports only 4 generic question types with 4 options (A-D), has no exam board awareness, and stores everything in localStorage.

### What Needs to Change

1. **Real AI generation** via Lovable AI (edge function) instead of fake heuristic generation
2. **Nigerian exam board formats**: JAMB (objectives only, A-E, 60 mins), WAEC (objectives A-E + theory/essay), NECO (objectives A-E + theory)
3. **5 options (A-E)** for all objective questions, matching JAMB/WAEC/NECO standard
4. **Question types aligned to Nigerian exams**: Objective (A-E), Theory (structured/essay), Fill-in-the-gap, Comprehension passages
5. **Database persistence** for generated question banks (not localStorage)
6. **Exam board-specific formatting**: JAMB-style numbering, WAEC Section A/B/C structure, NECO paper format
7. **Difficulty mapping** to exam board cognitive levels (Knowledge, Comprehension, Application, Analysis)
8. **PDF export** in exam board format with proper instructions and rubrics

### Plan

#### 1. Database: `braingenie_question_banks` and `braingenie_questions` tables

**`braingenie_question_banks`**: id, school_id, title, subject, class_level, exam_board (jamb/waec/neco/custom), term, academic_session, source_document_name, total_questions, created_by, created_at

**`braingenie_questions`**: id, bank_id, school_id, question_number, question_text, question_type (objective/theory/essay/comprehension/fill_in_gap), option_a through option_e, correct_answer, marks, cognitive_level (knowledge/comprehension/application/analysis), section (A/B/C for WAEC format), model_answer (for theory), created_at

Permissive RLS policies using existing helper functions.

#### 2. Edge Function: `braingenie-generate`

- Receives: extracted document text, subject, class, exam_board, question_count, question_types
- System prompt tailored per exam board:
  - **JAMB**: 60 objective questions, options A-E, single correct answer, no ambiguity, test recall + application
  - **WAEC**: Section A (objectives A-E), Section B (structured theory), Section C (essay) -- all from syllabus
  - **NECO**: Similar to WAEC but with NECO-specific phrasing conventions
- Uses tool calling to extract structured question JSON from AI response
- Model: `google/gemini-2.5-flash` for speed

#### 3. Refactored Frontend

Split the monolithic file into:
- **`BrainGenieAI.tsx`** (main page) -- simplified orchestrator
- **`components/ExamBoardSelector.tsx`** -- JAMB/WAEC/NECO/Custom toggle with format preview
- **`components/QuestionGeneratorForm.tsx`** -- Upload + settings (subject, class, board, count, sections)
- **`components/GeneratedQuestionsReview.tsx`** -- Review/edit with exam-board formatted preview
- **`components/QuestionBankLibrary.tsx`** -- Saved banks from database with search/filter
- **`components/ExamFormatPreview.tsx`** -- Shows questions formatted as actual JAMB/WAEC/NECO paper
- **`hooks/useBrainGenie.ts`** -- Database CRUD + edge function calls

Key UI changes:
- Exam board selector prominently displayed (JAMB / WAEC / NECO / Custom)
- Options A-E for all objectives (5 options, not 4)
- Section structure for WAEC/NECO (Section A: Objectives, Section B: Theory, Section C: Essay)
- Cognitive level tags per question
- PDF export in authentic exam format

#### 4. PDF Export in Exam Format

Using existing `jspdf` + `jspdf-autotable`:
- JAMB format: numbered 1-60, options (A)-(E), bubble-sheet style
- WAEC format: Section headers, instructions per section, marking scheme
- NECO format: Paper 1 (Objectives) / Paper 2 (Theory) separation

### Files to Create
- `supabase/migrations/xxx_braingenie_tables.sql`
- `supabase/functions/braingenie-generate/index.ts`
- `src/modules/braingenie/hooks/useBrainGenie.ts`
- `src/modules/braingenie/components/ExamBoardSelector.tsx`
- `src/modules/braingenie/components/QuestionGeneratorForm.tsx`
- `src/modules/braingenie/components/GeneratedQuestionsReview.tsx`
- `src/modules/braingenie/components/QuestionBankLibrary.tsx`
- `src/modules/braingenie/components/ExamFormatPreview.tsx`
- `src/modules/braingenie/lib/exportExamPDF.ts`
- `src/modules/braingenie/types/index.ts`

### Files to Modify
- `src/pages/BrainGenieAI.tsx` -- Replace with new modular implementation

