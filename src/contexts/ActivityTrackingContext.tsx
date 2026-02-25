/**
 * Activity Tracking Context
 * Wraps the entire app to enable activity tracking from any component.
 */

import React, { createContext, useContext } from "react";
import { useActivityTracker } from "@/hooks/useActivityTracker";

interface TrackActivityParams {
  action: string;
  actionCategory?: string;
  portal?: string;
  entityType?: string;
  entityId?: string;
  details?: Record<string, unknown>;
}

interface ActivityTrackingContextType {
  trackActivity: (params: TrackActivityParams) => Promise<void>;
}

const ActivityTrackingContext = createContext<ActivityTrackingContextType>({
  trackActivity: async () => {},
});

export const useActivityTracking = () => useContext(ActivityTrackingContext);

export const ActivityTrackingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { trackActivity } = useActivityTracker();

  return (
    <ActivityTrackingContext.Provider value={{ trackActivity }}>
      {children}
    </ActivityTrackingContext.Provider>
  );
};
