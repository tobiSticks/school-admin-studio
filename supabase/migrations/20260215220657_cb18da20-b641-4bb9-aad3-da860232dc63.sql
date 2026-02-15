
-- Create holidays table
CREATE TABLE public.holidays (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  date DATE NOT NULL,
  end_date DATE,
  type TEXT NOT NULL DEFAULT 'public' CHECK (type IN ('public', 'religious', 'school', 'cultural')),
  description TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  school_id UUID REFERENCES public.schools(id),
  created_by TEXT NOT NULL DEFAULT 'system',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;

-- Everyone can read active holidays
CREATE POLICY "Anyone can view active holidays"
  ON public.holidays FOR SELECT
  USING (is_active = true);

-- Only authenticated users can manage holidays
CREATE POLICY "Authenticated users can insert holidays"
  ON public.holidays FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can update holidays"
  ON public.holidays FOR UPDATE
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can delete holidays"
  ON public.holidays FOR DELETE
  USING (auth.uid() IS NOT NULL);

-- Seed with Nigerian public holidays and common school holidays
INSERT INTO public.holidays (name, date, type, description) VALUES
  ('New Year''s Day', '2026-01-01', 'public', 'Happy New Year! School resumes on January 6th.'),
  ('Workers'' Day', '2026-05-01', 'public', 'International Workers'' Day. No school activities.'),
  ('Children''s Day', '2026-05-27', 'public', 'Happy Children''s Day! Special activities planned.'),
  ('Democracy Day', '2026-06-12', 'public', 'Nigeria Democracy Day. School closed.'),
  ('Independence Day', '2026-10-01', 'public', 'Happy Independence Day Nigeria! 🇳🇬'),
  ('Christmas Day', '2026-12-25', 'public', 'Merry Christmas! Wishing all families a joyful celebration.'),
  ('Boxing Day', '2026-12-26', 'public', 'Boxing Day holiday. School resumes January 2027.'),
  ('Easter Monday', '2026-04-06', 'religious', 'Easter Monday. School resumes Tuesday.'),
  ('Good Friday', '2026-04-03', 'religious', 'Good Friday. A day of reflection.'),
  ('Eid-ul-Fitr', '2026-03-20', 'religious', 'Eid Mubarak! Celebrating the end of Ramadan.'),
  ('Eid-ul-Adha', '2026-05-27', 'religious', 'Eid-ul-Adha Mubarak! Festival of Sacrifice.'),
  ('Mid-Term Break', '2026-02-20', 'school', 'Mid-term break begins. Classes resume February 27th.'),
  ('Second Term Resumes', '2026-01-06', 'school', 'Welcome back! Second term classes begin today.');
