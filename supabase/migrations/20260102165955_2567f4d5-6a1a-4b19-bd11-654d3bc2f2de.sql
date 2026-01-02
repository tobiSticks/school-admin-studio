-- =====================================================
-- MULTI-TENANT SAAS ARCHITECTURE WITH DATA ISOLATION
-- =====================================================

-- 1. Create enum for school subscription status
CREATE TYPE public.subscription_status AS ENUM ('trial', 'active', 'suspended', 'cancelled');

-- 2. Create the schools (tenants) table
CREATE TABLE public.schools (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  domain TEXT,
  logo_url TEXT,
  address TEXT,
  phone TEXT,
  email TEXT,
  subscription_status subscription_status NOT NULL DEFAULT 'trial',
  subscription_plan TEXT DEFAULT 'basic',
  max_students INTEGER DEFAULT 100,
  max_staff INTEGER DEFAULT 20,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 3. Create super_admins table (platform-level admins)
CREATE TABLE public.super_admins (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT NOT NULL,
  name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 4. Create user_school_assignments table (links users to their school/tenant)
CREATE TABLE public.user_school_assignments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE NOT NULL,
  role TEXT NOT NULL DEFAULT 'user',
  is_admin BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, school_id)
);

-- 5. Create profiles table with school_id for tenant isolation
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  school_id UUID REFERENCES public.schools(id) ON DELETE SET NULL,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- 6. Enable RLS on all tables
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.super_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_school_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 7. Create security definer function to check if user is a super admin
CREATE OR REPLACE FUNCTION public.is_super_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.super_admins
    WHERE user_id = _user_id
  )
$$;

-- 8. Create security definer function to get user's school_id
CREATE OR REPLACE FUNCTION public.get_user_school_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT school_id
  FROM public.user_school_assignments
  WHERE user_id = _user_id
  LIMIT 1
$$;

-- 9. Create security definer function to check if user belongs to a school
CREATE OR REPLACE FUNCTION public.user_belongs_to_school(_user_id UUID, _school_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_school_assignments
    WHERE user_id = _user_id
    AND school_id = _school_id
  )
$$;

-- 10. Create security definer function to check if user is school admin
CREATE OR REPLACE FUNCTION public.is_school_admin(_user_id UUID, _school_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_school_assignments
    WHERE user_id = _user_id
    AND school_id = _school_id
    AND is_admin = true
  )
$$;

-- =====================================================
-- RLS POLICIES FOR SCHOOLS TABLE
-- =====================================================

-- Super admins can do everything with schools
CREATE POLICY "Super admins can manage all schools"
ON public.schools
FOR ALL
TO authenticated
USING (public.is_super_admin(auth.uid()));

-- School members can view their own school
CREATE POLICY "School members can view their school"
ON public.schools
FOR SELECT
TO authenticated
USING (public.user_belongs_to_school(auth.uid(), id));

-- =====================================================
-- RLS POLICIES FOR SUPER_ADMINS TABLE
-- =====================================================

-- Only super admins can view super admins
CREATE POLICY "Super admins can view super admins"
ON public.super_admins
FOR SELECT
TO authenticated
USING (public.is_super_admin(auth.uid()));

-- Only super admins can manage super admins
CREATE POLICY "Super admins can manage super admins"
ON public.super_admins
FOR ALL
TO authenticated
USING (public.is_super_admin(auth.uid()));

-- =====================================================
-- RLS POLICIES FOR USER_SCHOOL_ASSIGNMENTS TABLE
-- =====================================================

-- Super admins can manage all assignments
CREATE POLICY "Super admins can manage all assignments"
ON public.user_school_assignments
FOR ALL
TO authenticated
USING (public.is_super_admin(auth.uid()));

-- School admins can manage assignments for their school
CREATE POLICY "School admins can manage their school assignments"
ON public.user_school_assignments
FOR ALL
TO authenticated
USING (public.is_school_admin(auth.uid(), school_id));

-- Users can view their own assignments
CREATE POLICY "Users can view their own assignments"
ON public.user_school_assignments
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- =====================================================
-- RLS POLICIES FOR PROFILES TABLE
-- =====================================================

-- Super admins can view all profiles
CREATE POLICY "Super admins can view all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (public.is_super_admin(auth.uid()));

-- Users can view and update their own profile
CREATE POLICY "Users can manage their own profile"
ON public.profiles
FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Users can view profiles in their own school (tenant isolation)
CREATE POLICY "Users can view profiles in their school"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  school_id IS NOT NULL 
  AND public.user_belongs_to_school(auth.uid(), school_id)
);

-- =====================================================
-- TRIGGER FOR UPDATED_AT TIMESTAMPS
-- =====================================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_schools_updated_at
BEFORE UPDATE ON public.schools
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- TRIGGER TO CREATE PROFILE ON USER SIGNUP
-- =====================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name', '')
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();