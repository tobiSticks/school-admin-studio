import React, { createContext, useContext, ReactNode } from 'react';
import { AdmissionsPortalContextType } from '../types';
import { mockStats, mockApplications, mockAdmissionTests, mockEnrollments } from '../data/mockData';

const AdmissionsPortalContext = createContext<AdmissionsPortalContextType | undefined>(undefined);

export function AdmissionsPortalProvider({ children }: { children: ReactNode }) {
  const refreshData = () => {
    console.log('Refreshing admissions portal data...');
  };

  const value: AdmissionsPortalContextType = {
    stats: mockStats,
    applications: mockApplications,
    admissionTests: mockAdmissionTests,
    enrollments: mockEnrollments,
    refreshData
  };

  return (
    <AdmissionsPortalContext.Provider value={value}>
      {children}
    </AdmissionsPortalContext.Provider>
  );
}

export function useAdmissionsPortal() {
  const context = useContext(AdmissionsPortalContext);
  if (context === undefined) {
    throw new Error('useAdmissionsPortal must be used within a AdmissionsPortalProvider');
  }
  return context;
}
