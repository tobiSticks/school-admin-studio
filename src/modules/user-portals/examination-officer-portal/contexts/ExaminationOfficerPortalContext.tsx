import React, { createContext, useContext, ReactNode } from 'react';
import { ExaminationOfficerPortalContextType } from '../types';
import { mockStats, mockExamSchedules, mockExamResults, mockInvigilators } from '../data/mockData';

const ExaminationOfficerPortalContext = createContext<ExaminationOfficerPortalContextType | undefined>(undefined);

export function ExaminationOfficerPortalProvider({ children }: { children: ReactNode }) {
  const refreshData = () => {
    console.log('Refreshing examination officer portal data...');
  };

  const value: ExaminationOfficerPortalContextType = {
    stats: mockStats,
    examSchedules: mockExamSchedules,
    examResults: mockExamResults,
    invigilators: mockInvigilators,
    refreshData
  };

  return (
    <ExaminationOfficerPortalContext.Provider value={value}>
      {children}
    </ExaminationOfficerPortalContext.Provider>
  );
}

export function useExaminationOfficerPortal() {
  const context = useContext(ExaminationOfficerPortalContext);
  if (context === undefined) {
    throw new Error('useExaminationOfficerPortal must be used within a ExaminationOfficerPortalProvider');
  }
  return context;
}
