import React, { createContext, useContext, ReactNode } from 'react';
import { VicePrincipalPortalContextType } from '../types';
import { mockStats, mockAcademicPerformance, mockDisciplinaryCases, mockTeacherReports } from '../data/mockData';

const VicePrincipalPortalContext = createContext<VicePrincipalPortalContextType | undefined>(undefined);

export function VicePrincipalPortalProvider({ children }: { children: ReactNode }) {
  const refreshData = () => {
    console.log('Refreshing vice principal portal data...');
  };

  const value: VicePrincipalPortalContextType = {
    stats: mockStats,
    academicPerformance: mockAcademicPerformance,
    disciplinaryCases: mockDisciplinaryCases,
    teacherReports: mockTeacherReports,
    refreshData
  };

  return (
    <VicePrincipalPortalContext.Provider value={value}>
      {children}
    </VicePrincipalPortalContext.Provider>
  );
}

export function useVicePrincipalPortal() {
  const context = useContext(VicePrincipalPortalContext);
  if (context === undefined) {
    throw new Error('useVicePrincipalPortal must be used within a VicePrincipalPortalProvider');
  }
  return context;
}
