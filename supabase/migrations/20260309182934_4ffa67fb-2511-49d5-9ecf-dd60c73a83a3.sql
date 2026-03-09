
CREATE OR REPLACE FUNCTION public.auto_submit_expired_assignments(p_school_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  affected_count integer;
BEGIN
  UPDATE assignment_submissions s
  SET 
    status = 'auto_submitted',
    submitted_at = s.started_at + (a.duration_minutes * interval '1 minute')
  FROM assignments a
  WHERE s.assignment_id = a.id
    AND s.school_id = p_school_id
    AND s.status = 'in_progress'
    AND s.started_at + (a.duration_minutes * interval '1 minute') < now();
  
  GET DIAGNOSTICS affected_count = ROW_COUNT;
  RETURN affected_count;
END;
$$;
