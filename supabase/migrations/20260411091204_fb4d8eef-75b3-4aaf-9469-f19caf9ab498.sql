
-- Add exam metadata columns to question banks
ALTER TABLE braingenie_question_banks 
  ADD COLUMN IF NOT EXISTS exam_type text DEFAULT 'exam',
  ADD COLUMN IF NOT EXISTS school_name text,
  ADD COLUMN IF NOT EXISTS time_allowed text,
  ADD COLUMN IF NOT EXISTS instructions text;

-- Add comprehension passage and sub-questions to questions
ALTER TABLE braingenie_questions
  ADD COLUMN IF NOT EXISTS passage_text text,
  ADD COLUMN IF NOT EXISTS sub_questions jsonb;
