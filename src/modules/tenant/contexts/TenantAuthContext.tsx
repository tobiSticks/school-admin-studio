/**
 * Tenant Authentication Context
 * Secure authentication for school users using Lovable Cloud
 */

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';

interface TenantUser {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  role: string | null;
  school_id: string | null;
  avatar_url: string | null;
  created_at: string;
}

interface SchoolAssignment {
  id: string;
  school_id: string;
  user_id: string;
  role: string;
  is_admin: boolean;
}

interface TenantAuthContextType {
  tenantUser: TenantUser | null;
  user: User | null;
  session: Session | null;
  schoolAssignment: SchoolAssignment | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSchoolAdmin: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (params: RegisterParams) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
}

interface RegisterParams {
  email: string;
  password: string;
  fullName: string;
}

const TenantAuthContext = createContext<TenantAuthContextType | undefined>(undefined);

export const TenantAuthProvider = ({ children }: { children: ReactNode }) => {
  const [tenantUser, setTenantUser] = useState<TenantUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [schoolAssignment, setSchoolAssignment] = useState<SchoolAssignment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSchoolAdmin, setIsSchoolAdmin] = useState(false);

  // Fetch user profile and school assignment
  const fetchUserData = useCallback(async (userId: string) => {
    try {
      // Fetch profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
        return { profile: null, assignment: null };
      }

      // Fetch school assignment
      const { data: assignment, error: assignmentError } = await supabase
        .from('user_school_assignments')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (assignmentError) {
        console.error('Error fetching school assignment:', assignmentError);
      }

      return { profile, assignment };
    } catch (err) {
      console.error('Error in fetchUserData:', err);
      return { profile: null, assignment: null };
    }
  }, []);

  useEffect(() => {
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        // Defer Supabase calls with setTimeout to prevent deadlock
        if (session?.user) {
          setTimeout(async () => {
            const { profile, assignment } = await fetchUserData(session.user.id);
            setTenantUser(profile);
            setSchoolAssignment(assignment);
            setIsSchoolAdmin(assignment?.is_admin ?? false);
            setIsLoading(false);
          }, 0);
        } else {
          setTenantUser(null);
          setSchoolAssignment(null);
          setIsSchoolAdmin(false);
          setIsLoading(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        const { profile, assignment } = await fetchUserData(session.user.id);
        setTenantUser(profile);
        setSchoolAssignment(assignment);
        setIsSchoolAdmin(assignment?.is_admin ?? false);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchUserData]);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setIsLoading(false);
        return { success: false, error: error.message };
      }

      if (data.user) {
        const { profile, assignment } = await fetchUserData(data.user.id);
        setTenantUser(profile);
        setSchoolAssignment(assignment);
        setIsSchoolAdmin(assignment?.is_admin ?? false);
        setIsLoading(false);
        return { success: true };
      }

      setIsLoading(false);
      return { success: false, error: 'Login failed. Please try again.' };
    } catch (err) {
      console.error('Login error:', err);
      setIsLoading(false);
      return { success: false, error: 'An unexpected error occurred.' };
    }
  }, [fetchUserData]);

  const register = useCallback(async (params: RegisterParams) => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email: params.email,
        password: params.password,
        options: {
          emailRedirectTo: `${window.location.origin}/tenant`,
          data: {
            full_name: params.fullName,
          },
        },
      });

      if (error) {
        setIsLoading(false);
        return { success: false, error: error.message };
      }

      if (data.user) {
        // The profile should be created automatically by the trigger
        setIsLoading(false);
        return { success: true };
      }

      setIsLoading(false);
      return { success: false, error: 'Registration failed. Please try again.' };
    } catch (err) {
      console.error('Registration error:', err);
      setIsLoading(false);
      return { success: false, error: 'An unexpected error occurred.' };
    }
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setTenantUser(null);
    setSchoolAssignment(null);
    setIsSchoolAdmin(false);
    setUser(null);
    setSession(null);
  }, []);

  return (
    <TenantAuthContext.Provider 
      value={{ 
        tenantUser,
        user,
        session,
        schoolAssignment,
        isAuthenticated: !!user && !!tenantUser, 
        isLoading, 
        isSchoolAdmin,
        login, 
        register,
        logout,
      }}
    >
      {children}
    </TenantAuthContext.Provider>
  );
};

export const useTenantAuth = () => {
  const context = useContext(TenantAuthContext);
  if (context === undefined) {
    throw new Error('useTenantAuth must be used within a TenantAuthProvider');
  }
  return context;
};
