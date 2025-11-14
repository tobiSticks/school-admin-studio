/**
 * Authentication Context
 * Manages current user session and active role
 * No actual login - using mock data for demonstration
 */

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { StaffMember, RoleType } from '../types/roles';
import { mockStaffData } from '../data/mockStaff';

interface AuthContextType {
  currentUser: StaffMember | null;
  activeRole: RoleType;
  setActiveRole: (role: RoleType) => void;
  setCurrentUser: (user: StaffMember) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Mock current user as admin for demonstration
  const [currentUser, setCurrentUser] = useState<StaffMember>(mockStaffData[0]);
  const [activeRole, setActiveRole] = useState<RoleType>(currentUser.primaryRole);

  return (
    <AuthContext.Provider value={{ currentUser, activeRole, setActiveRole, setCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
