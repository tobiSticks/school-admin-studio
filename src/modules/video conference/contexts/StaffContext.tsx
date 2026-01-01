import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Developer: Staff Context for managing staff access and usage logs
// Timestamp: 2025-10-22
// Purpose: Centralized state management for staff data and activity tracking

export type StaffRole = 'Proprietor' | 'Principal' | 'Vice Principal' | 'Headmaster' | 'Headmistress' | 'Staff';

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  department: string;
  role: StaffRole;
}

export const ADMIN_ROLES: StaffRole[] = ['Proprietor', 'Principal', 'Vice Principal', 'Headmaster', 'Headmistress'];

export const isAdminRole = (role: StaffRole): boolean => {
  return ADMIN_ROLES.includes(role);
};

export interface UsageLog {
  id: string;
  staffId: string;
  staffName: string;
  action: string;
  timestamp: string;
  duration?: number;
}

interface StaffContextType {
  staff: StaffMember[];
  usageLogs: UsageLog[];
  addStaff: (staff: Omit<StaffMember, 'id'>) => void;
  updateStaff: (id: string, updates: Partial<StaffMember>) => void;
  deleteStaff: (id: string) => void;
  logUsage: (staffId: string, staffName: string, action: string) => void;
  isStaffActive: (staffId: string) => boolean;
}

const StaffContext = createContext<StaffContextType | undefined>(undefined);

export const StaffProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [usageLogs, setUsageLogs] = useState<UsageLog[]>([]);

  // Load staff and logs from localStorage on mount
  useEffect(() => {
    const savedStaff = localStorage.getItem('schoolStaff');
    const savedLogs = localStorage.getItem('usageLogs');
    
    if (savedStaff) {
      setStaff(JSON.parse(savedStaff));
    } else {
      // Initialize with sample staff for demo
      const initialStaff: StaffMember[] = [
        { id: '1', name: 'Mrs. Sarah Johnson', email: 'sarah@school.edu', isActive: true, department: 'Administration', role: 'Principal' },
        { id: '2', name: 'Mr. David Williams', email: 'david@school.edu', isActive: true, department: 'Administration', role: 'Vice Principal' },
        { id: '3', name: 'John Teacher', email: 'john@school.edu', isActive: true, department: 'Mathematics', role: 'Staff' },
        { id: '4', name: 'Mike Counselor', email: 'mike@school.edu', isActive: false, department: 'Guidance', role: 'Staff' },
      ];
      setStaff(initialStaff);
      localStorage.setItem('schoolStaff', JSON.stringify(initialStaff));
    }
    
    if (savedLogs) {
      setUsageLogs(JSON.parse(savedLogs));
    }
  }, []);

  // Save to localStorage whenever staff or logs change
  useEffect(() => {
    if (staff.length > 0) {
      localStorage.setItem('schoolStaff', JSON.stringify(staff));
    }
  }, [staff]);

  useEffect(() => {
    if (usageLogs.length > 0) {
      localStorage.setItem('usageLogs', JSON.stringify(usageLogs));
    }
  }, [usageLogs]);

  const addStaff = (newStaff: Omit<StaffMember, 'id'>) => {
    const staffMember: StaffMember = {
      ...newStaff,
      id: Date.now().toString(),
    };
    setStaff(prev => [...prev, staffMember]);
  };

  const updateStaff = (id: string, updates: Partial<StaffMember>) => {
    setStaff(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteStaff = (id: string) => {
    setStaff(prev => prev.filter(s => s.id !== id));
  };

  const logUsage = (staffId: string, staffName: string, action: string) => {
    const log: UsageLog = {
      id: Date.now().toString(),
      staffId,
      staffName,
      action,
      timestamp: new Date().toISOString(),
    };
    setUsageLogs(prev => [log, ...prev]);
    console.log(`[${new Date().toLocaleString()}] ${staffName} - ${action}`);
  };

  const isStaffActive = (staffId: string): boolean => {
    const member = staff.find(s => s.id === staffId);
    return member?.isActive ?? false;
  };

  return (
    <StaffContext.Provider value={{ 
      staff, 
      usageLogs, 
      addStaff, 
      updateStaff, 
      deleteStaff, 
      logUsage,
      isStaffActive 
    }}>
      {children}
    </StaffContext.Provider>
  );
};

export const useStaff = () => {
  const context = useContext(StaffContext);
  if (!context) {
    throw new Error('useStaff must be used within StaffProvider');
  }
  return context;
};
