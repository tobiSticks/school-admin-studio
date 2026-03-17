/**
 * User Portal Authentication Context
 * Secure authentication for portal users with role-based access control
 */

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';

// Portal role types matching the database enum
export type PortalRole = 
  | 'parent'
  | 'student'
  | 'teacher'
  | 'librarian'
  | 'bursar'
  | 'accountant'
  | 'hod'
  | 'principal'
  | 'vice_principal'
  | 'admin'
  | 'hr'
  | 'examination_officer'
  | 'ministry_of_education';

interface PortalUser {
  id: string;
  user_id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
}

interface UserPortalAuthContextType {
  user: User | null;
  session: Session | null;
  portalUser: PortalUser | null;
  portalRoles: PortalRole[];
  isAuthenticated: boolean;
  isLoading: boolean;
  activePortal: PortalRole | null;
  hasPortalAccess: (role: PortalRole) => boolean;
  login: (email: string, password: string, portal: PortalRole) => Promise<{ success: boolean; error?: string }>;
  register: (params: RegisterParams) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  setActivePortal: (portal: PortalRole) => void;
}

interface RegisterParams {
  email: string;
  password: string;
  fullName: string;
  portalRole: PortalRole;
}

const UserPortalAuthContext = createContext<UserPortalAuthContextType | undefined>(undefined);

export const UserPortalAuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [portalUser, setPortalUser] = useState<PortalUser | null>(null);
  const [portalRoles, setPortalRoles] = useState<PortalRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activePortal, setActivePortal] = useState<PortalRole | null>(null);

  // Fetch user profile and portal roles
  const fetchUserData = useCallback(async (userId: string) => {
    try {
      // Fetch profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, user_id, email, full_name, avatar_url')
        .eq('user_id', userId)
        .maybeSingle();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
      }

      // Fetch portal roles using the security definer function
      const { data: roles, error: rolesError } = await supabase
        .rpc('get_user_portal_roles', { _user_id: userId });

      if (rolesError) {
        console.error('Error fetching portal roles:', rolesError);
      }

      return { 
        profile: profile as PortalUser | null, 
        roles: (roles as PortalRole[]) || [] 
      };
    } catch (err) {
      console.error('Error in fetchUserData:', err);
      return { profile: null, roles: [] };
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
            const { profile, roles } = await fetchUserData(session.user.id);
            setPortalUser(profile);
            setPortalRoles(roles);
            setIsLoading(false);
          }, 0);
        } else {
          setPortalUser(null);
          setPortalRoles([]);
          setActivePortal(null);
          setIsLoading(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        fetchUserData(session.user.id).then(({ profile, roles }) => {
          setPortalUser(profile);
          setPortalRoles(roles);
          setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchUserData]);

  const hasPortalAccess = useCallback((role: PortalRole): boolean => {
    return portalRoles.includes(role);
  }, [portalRoles]);

  const login = async (email: string, password: string, portal: PortalRole): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setIsLoading(false);
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Check if user has access to this portal
        const { data: hasRole, error: roleError } = await supabase
          .rpc('has_portal_role', { _user_id: data.user.id, _role: portal });

        if (roleError) {
          console.error('Error checking portal role:', roleError);
          await supabase.auth.signOut();
          setIsLoading(false);
          return { success: false, error: 'Failed to verify portal access' };
        }

        if (!hasRole) {
          await supabase.auth.signOut();
          setIsLoading(false);
          return { success: false, error: `You do not have access to the ${portal.replace('_', ' ')} portal` };
        }

        setActivePortal(portal);
        const { profile, roles } = await fetchUserData(data.user.id);
        setPortalUser(profile);
        setPortalRoles(roles);
      }

      setIsLoading(false);
      return { success: true };
    } catch (err) {
      setIsLoading(false);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const register = async ({ email, password, fullName, portalRole }: RegisterParams): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const redirectUrl = `${window.location.origin}/portal/${portalRole}/login`;

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        setIsLoading(false);
        if (error.message.includes('already registered')) {
          return { success: false, error: 'This email is already registered. Please login instead.' };
        }
        return { success: false, error: error.message };
      }

      // Note: Portal role assignment should be done by admin, not during self-registration
      // For demo purposes, we'll add the role directly
      if (data.user) {
        const { error: roleError } = await supabase
          .from('user_portal_roles')
          .insert({
            user_id: data.user.id,
            portal_role: portalRole,
          });

        if (roleError) {
          console.error('Error assigning portal role:', roleError);
        }
      }

      setIsLoading(false);
      return { success: true };
    } catch (err) {
      setIsLoading(false);
      return { success: false, error: 'An unexpected error occurred during registration' };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setPortalUser(null);
    setPortalRoles([]);
    setActivePortal(null);
  };

  const value: UserPortalAuthContextType = {
    user,
    session,
    portalUser,
    portalRoles,
    isAuthenticated: !!user,
    isLoading,
    activePortal,
    hasPortalAccess,
    login,
    register,
    logout,
    setActivePortal,
  };

  return (
    <UserPortalAuthContext.Provider value={value}>
      {children}
    </UserPortalAuthContext.Provider>
  );
};

export const useUserPortalAuth = () => {
  const context = useContext(UserPortalAuthContext);
  if (context === undefined) {
    throw new Error('useUserPortalAuth must be used within a UserPortalAuthProvider');
  }
  return context;
};
