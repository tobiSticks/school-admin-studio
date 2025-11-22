import React, { createContext, useContext, ReactNode } from 'react';
import { HRPortalContextType } from '../types';
import { mockStats, mockStaff, mockLeaveRequests, mockRecruitments, mockPerformanceReviews } from '../data/mockData';

const HRPortalContext = createContext<HRPortalContextType | undefined>(undefined);

export function HRPortalProvider({ children }: { children: ReactNode }) {
  const refreshData = () => {
    console.log('Refreshing HR portal data...');
  };

  const value: HRPortalContextType = {
    stats: mockStats,
    staff: mockStaff,
    leaveRequests: mockLeaveRequests,
    recruitments: mockRecruitments,
    performanceReviews: mockPerformanceReviews,
    refreshData
  };

  return (
    <HRPortalContext.Provider value={value}>
      {children}
    </HRPortalContext.Provider>
  );
}

export function useHRPortal() {
  const context = useContext(HRPortalContext);
  if (context === undefined) {
    throw new Error('useHRPortal must be used within a HRPortalProvider');
  }
  return context;
}
