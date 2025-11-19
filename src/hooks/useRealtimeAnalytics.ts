import { useState, useEffect, useCallback } from 'react';
import { calculateSystemAnalytics } from '@/lib/systemAnalytics';

export interface RealtimeConfig {
  enabled: boolean;
  interval: number; // in milliseconds
}

export function useRealtimeAnalytics(config: RealtimeConfig) {
  const [analytics, setAnalytics] = useState(() => calculateSystemAnalytics());
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isUpdating, setIsUpdating] = useState(false);

  const updateAnalytics = useCallback(() => {
    setIsUpdating(true);
    
    // Simulate data fetching delay
    setTimeout(() => {
      // Calculate new analytics with slight random variations to simulate real-time changes
      const newAnalytics = calculateSystemAnalytics();
      
      // Add random variations to simulate live data
      const variation = () => Math.floor(Math.random() * 10) - 5; // -5 to +5
      
      setAnalytics({
        ...newAnalytics,
        overview: {
          ...newAnalytics.overview,
          totalStudents: Math.max(0, newAnalytics.overview.totalStudents + variation()),
          activeUsers: Math.max(0, newAnalytics.overview.activeUsers + variation()),
          securityIncidents: Math.max(0, newAnalytics.overview.securityIncidents + Math.floor(Math.random() * 3)),
        },
        students: {
          ...newAnalytics.students,
          averageAttendance: Math.max(0, Math.min(100, newAnalytics.students.averageAttendance + Math.floor(Math.random() * 5) - 2)),
        },
        financial: {
          ...newAnalytics.financial,
          monthlyRevenue: newAnalytics.financial.monthlyRevenue.map(item => ({
            ...item,
            amount: Math.max(0, item.amount + Math.floor(Math.random() * 5000) - 2000),
          })),
        },
        security: {
          ...newAnalytics.security,
          activeUsers: Math.max(0, newAnalytics.security.activeUsers + variation()),
          suspiciousLogins: Math.max(0, newAnalytics.security.suspiciousLogins + Math.floor(Math.random() * 2)),
        },
        operations: {
          ...newAnalytics.operations,
          recentActivities: Math.max(0, newAnalytics.operations.recentActivities + variation()),
        },
      });
      
      setLastUpdate(new Date());
      setIsUpdating(false);
    }, 500);
  }, []);

  useEffect(() => {
    if (!config.enabled) return;

    // Initial update
    updateAnalytics();

    // Set up interval for auto-refresh
    const intervalId = setInterval(updateAnalytics, config.interval);

    return () => clearInterval(intervalId);
  }, [config.enabled, config.interval, updateAnalytics]);

  return {
    analytics,
    lastUpdate,
    isUpdating,
    refresh: updateAnalytics,
  };
}
