/**
 * Super Admin Authentication Context
 * Separate authentication system for Super Admin
 */

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { SuperAdmin } from '../types';
import { mockSuperAdmin } from '../data/mockData';

interface SuperAdminAuthContextType {
  superAdmin: SuperAdmin | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const SuperAdminAuthContext = createContext<SuperAdminAuthContextType | undefined>(undefined);

// Demo credentials - In production, this would be server-side validated
const DEMO_CREDENTIALS = {
  email: 'superadmin@isos.edu',
  password: 'SuperAdmin@2024',
};

export const SuperAdminAuthProvider = ({ children }: { children: ReactNode }) => {
  const [superAdmin, setSuperAdmin] = useState<SuperAdmin | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (email === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password) {
      setSuperAdmin(mockSuperAdmin);
      setIsLoading(false);
      return { success: true };
    }
    
    setIsLoading(false);
    return { success: false, error: 'Invalid credentials. Please check your email and password.' };
  }, []);

  const logout = useCallback(() => {
    setSuperAdmin(null);
  }, []);

  return (
    <SuperAdminAuthContext.Provider 
      value={{ 
        superAdmin, 
        isAuthenticated: !!superAdmin, 
        isLoading, 
        login, 
        logout 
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
