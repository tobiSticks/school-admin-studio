import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { 
  Notification, 
  NotificationPreferences, 
  NotificationFilters, 
  NotificationStats,
  NotificationType,
  NotificationPriority,
  NotificationStatus
} from '../types';
import { mockNotifications, defaultNotificationPreferences } from '../data/mock-notifications';
import { playNotificationSound, showDesktopNotification } from '@/utils/notifications';

interface NotificationContextType {
  notifications: Notification[];
  preferences: NotificationPreferences;
  filters: NotificationFilters;
  stats: NotificationStats;
  loading: boolean;
  
  // Actions
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  archiveNotification: (id: string) => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;
  updateFilters: (filters: Partial<NotificationFilters>) => void;
  resetFilters: () => void;
  updatePreferences: (preferences: Partial<NotificationPreferences>) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'status'>) => void;
  getFilteredNotifications: () => Notification[];
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const STORAGE_KEY = 'notification_data';
const PREFERENCES_KEY = 'notification_preferences';

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences>(defaultNotificationPreferences);
  const [filters, setFilters] = useState<NotificationFilters>({});
  const [loading, setLoading] = useState(true);

  // Load data from localStorage
  useEffect(() => {
    const storedNotifications = localStorage.getItem(STORAGE_KEY);
    const storedPreferences = localStorage.getItem(PREFERENCES_KEY);

    if (storedNotifications) {
      setNotifications(JSON.parse(storedNotifications));
    } else {
      setNotifications(mockNotifications);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mockNotifications));
    }

    if (storedPreferences) {
      setPreferences(JSON.parse(storedPreferences));
    }

    setLoading(false);
  }, []);

  // Save notifications to localStorage
  useEffect(() => {
    if (!loading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    }
  }, [notifications, loading]);

  // Save preferences to localStorage
  useEffect(() => {
    if (!loading) {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    }
  }, [preferences, loading]);

  // Calculate stats
  const stats: NotificationStats = React.useMemo(() => {
    const byType: Record<NotificationType, number> = {
      academic: 0, finance: 0, attendance: 0, communication: 0,
      system: 0, announcement: 0, assignment: 0, exam: 0, fee: 0, event: 0
    };
    const byPriority: Record<NotificationPriority, number> = {
      low: 0, medium: 0, high: 0, urgent: 0
    };

    let unread = 0, read = 0, archived = 0;

    notifications.forEach(n => {
      byType[n.type]++;
      byPriority[n.priority]++;
      if (n.status === 'unread') unread++;
      else if (n.status === 'read') read++;
      else if (n.status === 'archived') archived++;
    });

    return {
      total: notifications.length,
      unread,
      read,
      archived,
      byType,
      byPriority
    };
  }, [notifications]);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === id && n.status === 'unread'
          ? { ...n, status: 'read' as NotificationStatus, readAt: new Date().toISOString() }
          : n
      )
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev =>
      prev.map(n =>
        n.status === 'unread'
          ? { ...n, status: 'read' as NotificationStatus, readAt: new Date().toISOString() }
          : n
      )
    );
  }, []);

  const archiveNotification = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n =>
        n.id === id
          ? { ...n, status: 'archived' as NotificationStatus, archivedAt: new Date().toISOString() }
          : n
      )
    );
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const updateFilters = useCallback((newFilters: Partial<NotificationFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({});
  }, []);

  const updatePreferences = useCallback((newPrefs: Partial<NotificationPreferences>) => {
    setPreferences(prev => ({ ...prev, ...newPrefs }));
  }, []);

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'createdAt' | 'status'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      status: 'unread'
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Play sound and show desktop notification if enabled
    if (preferences.soundEnabled) {
      playNotificationSound();
    }
    if (preferences.desktopEnabled) {
      showDesktopNotification(notification.title, { body: notification.message });
    }
  }, [preferences]);

  const getFilteredNotifications = useCallback(() => {
    return notifications.filter(n => {
      if (filters.type && n.type !== filters.type) return false;
      if (filters.priority && n.priority !== filters.priority) return false;
      if (filters.status && n.status !== filters.status) return false;
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        if (!n.title.toLowerCase().includes(query) && !n.message.toLowerCase().includes(query)) {
          return false;
        }
      }
      if (filters.dateFrom && new Date(n.createdAt) < new Date(filters.dateFrom)) return false;
      if (filters.dateTo && new Date(n.createdAt) > new Date(filters.dateTo)) return false;
      return true;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notifications, filters]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        preferences,
        filters,
        stats,
        loading,
        markAsRead,
        markAllAsRead,
        archiveNotification,
        deleteNotification,
        clearAllNotifications,
        updateFilters,
        resetFilters,
        updatePreferences,
        addNotification,
        getFilteredNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
