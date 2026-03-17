import React, { createContext, useContext, ReactNode } from 'react';
import { MinistryPortalContextType } from '../types';
import {
  mockStats,
  mockSchools,
  mockAcademics,
  mockFinances,
  mockStaffDistribution,
  mockCompliance,
  mockReports,
  mockRegionalDistribution,
} from '../data/mockData';

const MinistryPortalContext = createContext<MinistryPortalContextType | undefined>(undefined);

export function MinistryPortalProvider({ children }: { children: ReactNode }) {
  const refreshData = () => {
    console.log('Refreshing ministry portal data...');
  };

  const value: MinistryPortalContextType = {
    stats: mockStats,
    schools: mockSchools,
    academics: mockAcademics,
    finances: mockFinances,
    staffDistribution: mockStaffDistribution,
    compliance: mockCompliance,
    reports: mockReports,
    regionalDistribution: mockRegionalDistribution,
    refreshData,
  };

  return (
    <MinistryPortalContext.Provider value={value}>
      {children}
    </MinistryPortalContext.Provider>
  );
}

export function useMinistryPortal() {
  const context = useContext(MinistryPortalContext);
  if (!context) {
    throw new Error('useMinistryPortal must be used within a MinistryPortalProvider');
  }
  return context;
}
