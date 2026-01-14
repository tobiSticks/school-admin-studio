-- Fix infinite recursion in profiles RLS policies
-- The "Users can view basic info in their school" policy causes recursion because it queries profiles table

-- Drop the problematic policies
DROP POLICY IF EXISTS "Users can view basic info in their school" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;

-- Create a security definer function to check if user shares a school with another user
CREATE OR REPLACE FUNCTION public.user_shares_school_with(_user_id uuid, _target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_school_assignments usa1
    JOIN public.user_school_assignments usa2 ON usa1.school_id = usa2.school_id
    WHERE usa1.user_id = _user_id
    AND usa2.user_id = _target_user_id
  )
$$;

-- Recreate the policies using the security definer function
CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can view profiles in same school"
ON public.profiles
FOR SELECT
USING (public.user_shares_school_with(auth.uid(), user_id));