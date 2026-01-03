-- Create enum for portal roles
CREATE TYPE public.portal_role AS ENUM (
  'parent',
  'student', 
  'teacher',
  'librarian',
  'bursar',
  'accountant',
  'hod',
  'principal',
  'admin',
  'hr',
  'examination_officer'
);

-- Create user_portal_roles table
CREATE TABLE public.user_portal_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  portal_role portal_role NOT NULL,
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, portal_role, school_id)
);

-- Enable RLS
ALTER TABLE public.user_portal_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check portal role (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_portal_role(_user_id UUID, _role portal_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_portal_roles
    WHERE user_id = _user_id
      AND portal_role = _role
  )
$$;

-- Create function to get user portal roles
CREATE OR REPLACE FUNCTION public.get_user_portal_roles(_user_id UUID)
RETURNS SETOF portal_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT portal_role
  FROM public.user_portal_roles
  WHERE user_id = _user_id
$$;

-- RLS Policies for user_portal_roles table
-- Users can view their own portal roles
CREATE POLICY "Users can view their own portal roles"
ON public.user_portal_roles
FOR SELECT
USING (user_id = auth.uid());

-- School admins can manage portal roles for their school
CREATE POLICY "School admins can manage portal roles"
ON public.user_portal_roles
FOR ALL
USING (is_school_admin(auth.uid(), school_id));

-- Super admins can manage all portal roles
CREATE POLICY "Super admins can manage all portal roles"
ON public.user_portal_roles
FOR ALL
USING (is_super_admin(auth.uid()));