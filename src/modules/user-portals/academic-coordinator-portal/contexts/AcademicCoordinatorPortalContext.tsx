import React, { createContext, useContext, ReactNode } from 'react';
import { AcademicCoordinatorPortalContextType } from '../types';
import { mockStats, mockCurriculumPlans, mockTeacherEvaluations, mockReports } from '../data/mockData';

const AcademicCoordinatorPortalContext = createContext<AcademicCoordinatorPortalContextType | undefined>(undefined);

export function AcademicCoordinatorPortalProvider({ children }: { children: ReactNode }) {
  const refreshData = () => {
    console.log('Refreshing academic coordinator portal data...');
  };

  const value: AcademicCoordinatorPortalContextType = {
    stats: mockStats,
    curriculumPlans: mockCurriculumPlans,
    teacherEvaluations: mockTeacherEvaluations,
    reports: mockReports,
    refreshData
  };

  return (
    <AcademicCoordinatorPortalContext.Provider value={value}>
      {children}
    </AcademicCoordinatorPortalContext.Provider>
  );
}

export function useAcademicCoordinatorPortal() {
  const context = useContext(AcademicCoordinatorPortalContext);
  if (context === undefined) {
    throw new Error('useAcademicCoordinatorPortal must be used within a AcademicCoordinatorPortalProvider');
  }
  return context;
}
