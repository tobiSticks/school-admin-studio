-- Create a security definer function to register the first super admin
-- This bypasses RLS for the initial super admin creation
CREATE OR REPLACE FUNCTION public.register_super_admin(
  _user_id uuid,
  _email text,
  _name text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_count int;
BEGIN
  -- Check if this user is already a super admin
  IF EXISTS (SELECT 1 FROM public.super_admins WHERE user_id = _user_id) THEN
    RETURN true; -- Already registered
  END IF;
  
  -- Get current count of super admins
  SELECT COUNT(*) INTO admin_count FROM public.super_admins;
  
  -- Allow registration if:
  -- 1. There are no super admins yet (first admin), OR
  -- 2. The caller is already a super admin (inviting new admins)
  IF admin_count = 0 OR is_super_admin(auth.uid()) THEN
    INSERT INTO public.super_admins (user_id, email, name)
    VALUES (_user_id, _email, _name);
    RETURN true;
  END IF;
  
  -- Not authorized
  RETURN false;
END;
$$;