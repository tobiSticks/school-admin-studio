-- Function to get all schools for a user with assignment details
CREATE OR REPLACE FUNCTION public.get_user_schools(_user_id uuid)
RETURNS TABLE (
  school_id uuid,
  school_name text,
  school_slug text,
  school_logo text,
  subscription_status subscription_status,
  role text,
  is_admin boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    s.id, s.name, s.slug, s.logo_url, s.subscription_status,
    usa.role, usa.is_admin
  FROM user_school_assignments usa
  JOIN schools s ON s.id = usa.school_id
  WHERE usa.user_id = _user_id
  ORDER BY s.name;
$$;