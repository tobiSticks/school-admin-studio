import { useState, useEffect } from "react";

export interface Activity {
  id: string;
  action: string;
  details: string;
  staffName: string;
  timestamp: string;
  date: string;
  time: string;
}

const ACTIVITY_LOG_KEY = "edu_activity_log";
const STAFF_NAME_KEY = "edu_staff_name";

export const useActivityLog = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [staffName, setStaffName] = useState<string>("");

  useEffect(() => {
    const storedActivities = localStorage.getItem(ACTIVITY_LOG_KEY);
    const storedStaffName = localStorage.getItem(STAFF_NAME_KEY);
    
    if (storedActivities) {
      setActivities(JSON.parse(storedActivities));
    }
    if (storedStaffName) {
      setStaffName(storedStaffName);
    }
  }, []);

  const updateStaffName = (name: string) => {
    setStaffName(name);
    localStorage.setItem(STAFF_NAME_KEY, name);
  };

  const logActivity = (action: string, details: string) => {
    const now = new Date();
    const activity: Activity = {
      id: crypto.randomUUID(),
      action,
      details,
      staffName: staffName || "Unknown Staff",
      timestamp: now.toISOString(),
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString(),
    };

    const updatedActivities = [activity, ...activities];
    setActivities(updatedActivities);
    localStorage.setItem(ACTIVITY_LOG_KEY, JSON.stringify(updatedActivities));
  };

  const clearActivities = () => {
    setActivities([]);
    localStorage.removeItem(ACTIVITY_LOG_KEY);
  };

  return {
    activities,
    staffName,
    updateStaffName,
    logActivity,
    clearActivities,
  };
};
