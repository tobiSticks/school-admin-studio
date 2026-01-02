/**
 * Super Admin Authentication Context
 * Separate authentication system for Super Admin
 */

import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { SuperAdmin } from '../types';
import { mockSuperAdmin } from '../data/mockData';

interface UpdateCredentialsParams {
  currentEmail?: string;
  newEmail?: string;
  currentPassword?: string;
  newPassword?: string;
}

interface SuperAdminAuthContextType {
  superAdmin: SuperAdmin | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateCredentials: (params: UpdateCredentialsParams) => Promise<{ success: boolean; error?: string }>;
}

const SuperAdminAuthContext = createContext<SuperAdminAuthContextType | undefined>(undefined);

// Credentials stored in state - In production, this would be server-side
const getStoredCredentials = () => {
  const stored = localStorage.getItem('superAdminCredentials');
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    email: 'superadmin@isos.edu',
    password: 'SuperAdmin@2024',
  };
};

const saveCredentials = (credentials: { email: string; password: string }) => {
  localStorage.setItem('superAdminCredentials', JSON.stringify(credentials));
};

export const SuperAdminAuthProvider = ({ children }: { children: ReactNode }) => {
  const [superAdmin, setSuperAdmin] = useState<SuperAdmin | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [credentials, setCredentials] = useState(getStoredCredentials);

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const currentCreds = getStoredCredentials();
    
    if (email === currentCreds.email && password === currentCreds.password) {
      const updatedAdmin = { ...mockSuperAdmin, email };
      setSuperAdmin(updatedAdmin);
      setIsLoading(false);
      return { success: true };
    }
    
    setIsLoading(false);
    return { success: false, error: 'Invalid credentials. Please check your email and password.' };
  }, []);

  const logout = useCallback(() => {
    setSuperAdmin(null);
  }, []);

  const updateCredentials = useCallback(async (params: UpdateCredentialsParams) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const currentCreds = getStoredCredentials();
    
    // Handle email update
    if (params.newEmail && params.currentEmail) {
      if (params.currentEmail !== currentCreds.email) {
        return { success: false, error: 'Current email does not match.' };
      }
      
      const newCreds = { ...currentCreds, email: params.newEmail };
      saveCredentials(newCreds);
      setCredentials(newCreds);
      
      // Update the superAdmin state with new email
      if (superAdmin) {
        setSuperAdmin({ ...superAdmin, email: params.newEmail });
      }
      
      return { success: true };
    }
    
    // Handle password update
    if (params.newPassword && params.currentPassword) {
      if (params.currentPassword !== currentCreds.password) {
        return { success: false, error: 'Current password is incorrect.' };
      }
      
      const newCreds = { ...currentCreds, password: params.newPassword };
      saveCredentials(newCreds);
      setCredentials(newCreds);
      
      return { success: true };
    }
    
    return { success: false, error: 'Invalid update parameters.' };
  }, [superAdmin]);

  return (
    <SuperAdminAuthContext.Provider 
      value={{ 
        superAdmin, 
        isAuthenticated: !!superAdmin, 
        isLoading, 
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
