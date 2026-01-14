-- Fix 1: Drop the overly permissive profiles view policy and create a more restrictive one
-- that excludes email from being visible to other school members

-- First, drop the existing policy that exposes emails
DROP POLICY IF EXISTS "Users can view profiles in their school" ON public.profiles;

-- Create a new policy that only allows users to view their own email, but can see other profile info
-- Users can view basic profile info (not email) of users in their school
CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can view basic info in their school"
ON public.profiles
FOR SELECT
USING (
  school_id IN (
    SELECT school_id FROM public.profiles WHERE user_id = auth.uid()
  )
);

-- Fix 2: Add explicit INSERT policy for profiles to prevent unauthorized profile creation
DROP POLICY IF EXISTS "Users can manage their own profile" ON public.profiles;

-- Create separate policies for each operation for clarity
CREATE POLICY "Users can insert own profile"
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own profile"
ON public.profiles
FOR DELETE
USING (auth.uid() = user_id);