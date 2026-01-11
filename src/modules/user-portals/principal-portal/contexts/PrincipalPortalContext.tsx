import React, { createContext, useContext, ReactNode } from 'react';
import { PrincipalPortalContextType } from '../types';
import { mockStats, mockOverview, mockStaffPerformance, mockDepartments, mockPendingApprovals, mockEvents, mockAcademicRecords, mockFinanceRecords, mockReports } from '../data/mockData';

const PrincipalPortalContext = createContext<PrincipalPortalContextType | undefined>(undefined);

export function PrincipalPortalProvider({ children }: { children: ReactNode }) {
  const refreshData = () => {
    console.log('Refreshing principal portal data...');
  };

  const value: PrincipalPortalContextType = {
    stats: mockStats,
    overview: mockOverview,
    staffPerformance: mockStaffPerformance,
    departments: mockDepartments,
    pendingApprovals: mockPendingApprovals,
    events: mockEvents,
    academicRecords: mockAcademicRecords,
    financeRecords: mockFinanceRecords,
    reports: mockReports,
    refreshData
  };

  return (
    <PrincipalPortalContext.Provider value={value}>
      {children}
    </PrincipalPortalContext.Provider>
  );
}

export function usePrincipalPortal() {
  const context = useContext(PrincipalPortalContext);
  if (context === undefined) {
    throw new Error('usePrincipalPortal must be used within a PrincipalPortalProvider');
  }
  return context;
}
