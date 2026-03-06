
CREATE TABLE public.leave_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id uuid NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  staff_name text NOT NULL,
  employee_id text,
  leave_type text NOT NULL DEFAULT 'annual',
  start_date date NOT NULL,
  end_date date NOT NULL,
  days_requested integer NOT NULL DEFAULT 1,
  reason text,
  supporting_document_url text,
  status text NOT NULL DEFAULT 'pending',
  reviewed_by uuid,
  reviewed_by_name text,
  reviewed_at timestamp with time zone,
  review_comment text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;

-- School admins full access
CREATE POLICY "School admins can manage leave requests"
  ON public.leave_requests FOR ALL
  USING (is_school_admin(auth.uid(), school_id));

-- Super admins full access
CREATE POLICY "Super admins can manage all leave requests"
  ON public.leave_requests FOR ALL
  USING (is_super_admin(auth.uid()));

-- Staff can insert their own leave requests
CREATE POLICY "Staff can insert own leave requests"
  ON public.leave_requests FOR INSERT
  WITH CHECK (user_belongs_to_school(auth.uid(), school_id) AND user_id = auth.uid());

-- Staff can view their own leave requests
CREATE POLICY "Staff can view own leave requests"
  ON public.leave_requests FOR SELECT
  USING (user_id = auth.uid());

-- School members can view all leave requests in their school
CREATE POLICY "School members can view school leave requests"
  ON public.leave_requests FOR SELECT
  USING (user_belongs_to_school(auth.uid(), school_id));
