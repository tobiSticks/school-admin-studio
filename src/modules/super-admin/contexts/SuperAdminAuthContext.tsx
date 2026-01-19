/**
 * Super Admin Authentication Context
 * Secure authentication system using Lovable Cloud
 */

import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';

interface SuperAdmin {
  id: string;
  user_id: string;
  email: string;
  name: string | null;
  created_at: string;
}

interface SuperAdminAuthContextType {
  superAdmin: SuperAdmin | null;
  user: User | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isSuperAdmin: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateCredentials: (params: UpdateCredentialsParams) => Promise<{ success: boolean; error?: string }>;
}

interface UpdateCredentialsParams {
  newEmail?: string;
  currentPassword?: string;
  newPassword?: string;
}

const SuperAdminAuthContext = createContext<SuperAdminAuthContextType | undefined>(undefined);

export const SuperAdminAuthProvider = ({ children }: { children: ReactNode }) => {
  const [superAdmin, setSuperAdmin] = useState<SuperAdmin | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  // Check if the current user is a super admin
  const checkSuperAdminStatus = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('super_admins')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error checking super admin status:', error);
        return null;
      }

      return data;
    } catch (err) {
      console.error('Error in checkSuperAdminStatus:', err);
      return null;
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
            const adminData = await checkSuperAdminStatus(session.user.id);
            setSuperAdmin(adminData);
            setIsSuperAdmin(!!adminData);
            setIsLoading(false);
          }, 0);
        } else {
          setSuperAdmin(null);
          setIsSuperAdmin(false);
          setIsLoading(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        const adminData = await checkSuperAdminStatus(session.user.id);
        setSuperAdmin(adminData);
        setIsSuperAdmin(!!adminData);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [checkSuperAdminStatus]);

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
        // Verify the user is a super admin
        let adminData = await checkSuperAdminStatus(data.user.id);
        
        if (!adminData) {
          // Try to register as super admin (will only succeed if no admins exist)
          const { data: registered } = await supabase.rpc('register_super_admin', {
            _user_id: data.user.id,
            _email: email,
            _name: data.user.user_metadata?.full_name || data.user.user_metadata?.name || 'Super Admin',
          });

          if (registered) {
            adminData = await checkSuperAdminStatus(data.user.id);
          }
        }

        if (!adminData) {
          // Not a super admin - sign them out
          await supabase.auth.signOut();
          setIsLoading(false);
          return { 
            success: false, 
            error: 'Access denied. You are not authorized as a Super Admin.' 
          };
        }

        setSuperAdmin(adminData);
        setIsSuperAdmin(true);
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
  }, [checkSuperAdminStatus]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setSuperAdmin(null);
    setIsSuperAdmin(false);
    setUser(null);
    setSession(null);
  }, []);

  const updateCredentials = useCallback(async (params: UpdateCredentialsParams) => {
    try {
      // Handle email update
      if (params.newEmail) {
        const { error } = await supabase.auth.updateUser({
          email: params.newEmail,
        });

        if (error) {
          return { success: false, error: error.message };
        }

        // Also update the super_admins table
        if (superAdmin) {
          await supabase
            .from('super_admins')
            .update({ email: params.newEmail })
            .eq('id', superAdmin.id);
        }

        return { success: true };
      }

      // Handle password update
      if (params.newPassword) {
        const { error } = await supabase.auth.updateUser({
          password: params.newPassword,
        });

        if (error) {
          return { success: false, error: error.message };
        }

        return { success: true };
      }

      return { success: false, error: 'Invalid update parameters.' };
    } catch (err) {
      console.error('Update credentials error:', err);
      return { success: false, error: 'An unexpected error occurred.' };
    }
  }, [superAdmin]);

  return (
    <SuperAdminAuthContext.Provider 
      value={{ 
        superAdmin, 
        user,
        session,
        isAuthenticated: !!superAdmin && isSuperAdmin, 
        isLoading, 
        isSuperAdmin,
        login, 
        logout,
        updateCredentials
      }}
    >
      {children}
    </SuperAdminAuthContext.Provider>
  );
};

export const useSuperAdminAuth = () => {
  const context = useContext(SuperAdminAuthContext);
  if (context === undefined) {
    throw new Error('useSuperAdminAuth must be used within a SuperAdminAuthProvider');
  }
  return context;
};
