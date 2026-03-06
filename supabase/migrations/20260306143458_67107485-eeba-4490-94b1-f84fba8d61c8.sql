
-- Add position columns to easysign_signatures
ALTER TABLE public.easysign_signatures
  ADD COLUMN IF NOT EXISTS position_x numeric DEFAULT 50,
  ADD COLUMN IF NOT EXISTS position_y numeric DEFAULT 90,
  ADD COLUMN IF NOT EXISTS position_page integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS width numeric DEFAULT 150,
  ADD COLUMN IF NOT EXISTS height numeric DEFAULT 60;

-- Create saved signatures table
CREATE TABLE IF NOT EXISTS public.easysign_saved_signatures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  label text NOT NULL DEFAULT 'My Signature',
  signature_data text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.easysign_saved_signatures ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own saved signatures"
  ON public.easysign_saved_signatures
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own saved signatures"
  ON public.easysign_saved_signatures
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own saved signatures"
  ON public.easysign_saved_signatures
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());
