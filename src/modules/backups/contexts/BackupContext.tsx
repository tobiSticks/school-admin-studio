import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BackupRecord, BackupSchedule, BackupSettings, RestorePoint, defaultBackupSettings } from '../types';

interface BackupContextType {
  backups: BackupRecord[];
  schedules: BackupSchedule[];
  settings: BackupSettings;
  restoreHistory: RestorePoint[];
  isBackingUp: boolean;
  isRestoring: boolean;
  currentProgress: number;
  createBackup: (modules: string[], type: BackupRecord['type'], name?: string) => Promise<void>;
  deleteBackup: (id: string) => void;
  restoreBackup: (backupId: string, modules: string[]) => Promise<void>;
  addSchedule: (schedule: Omit<BackupSchedule, 'id' | 'nextRun'>) => void;
  updateSchedule: (id: string, updates: Partial<BackupSchedule>) => void;
  deleteSchedule: (id: string) => void;
  updateSettings: (updates: Partial<BackupSettings>) => void;
}

const BackupContext = createContext<BackupContextType | undefined>(undefined);

const STORAGE_KEY = 'school_backups';
const SCHEDULES_KEY = 'backup_schedules';
const SETTINGS_KEY = 'backup_settings';
const RESTORE_KEY = 'restore_history';

// Generate mock backup data
const generateMockBackups = (): BackupRecord[] => {
  const now = new Date();
  return [
    {
      id: 'backup-001',
      name: 'Full System Backup',
      createdAt: new Date(now.getTime() - 86400000),
      size: '2.4 GB',
      type: 'full',
      status: 'completed',
      modules: ['students', 'staff', 'academics', 'finance', 'attendance'],
      createdBy: 'System',
      retentionDays: 30,
      checksum: 'a1b2c3d4e5f6',
    },
    {
      id: 'backup-002',
      name: 'Daily Incremental',
      createdAt: new Date(now.getTime() - 43200000),
      size: '156 MB',
      type: 'incremental',
      status: 'completed',
      modules: ['students', 'academics', 'attendance'],
      createdBy: 'System',
      retentionDays: 7,
      checksum: 'g7h8i9j0k1l2',
    },
    {
      id: 'backup-003',
      name: 'Finance Module Backup',
      createdAt: new Date(now.getTime() - 172800000),
      size: '89 MB',
      type: 'differential',
      status: 'completed',
      modules: ['finance'],
      createdBy: 'Admin',
      retentionDays: 90,
      checksum: 'm3n4o5p6q7r8',
    },
  ];
};

const generateMockSchedules = (): BackupSchedule[] => {
  const now = new Date();
  return [
    {
      id: 'schedule-001',
      name: 'Daily Full Backup',
      frequency: 'daily',
      type: 'full',
      modules: ['students', 'staff', 'academics', 'finance', 'attendance'],
      time: '02:00',
      enabled: true,
      retentionDays: 30,
      lastRun: new Date(now.getTime() - 86400000),
      nextRun: new Date(now.getTime() + 86400000),
    },
    {
      id: 'schedule-002',
      name: 'Weekly Archive',
      frequency: 'weekly',
      type: 'full',
      modules: ['students', 'staff', 'academics', 'finance', 'attendance', 'library', 'inventory'],
      time: '03:00',
      dayOfWeek: 0,
      enabled: true,
      retentionDays: 90,
      lastRun: new Date(now.getTime() - 604800000),
      nextRun: new Date(now.getTime() + 604800000),
    },
  ];
};

export const BackupProvider = ({ children }: { children: ReactNode }) => {
  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [schedules, setSchedules] = useState<BackupSchedule[]>([]);
  const [settings, setSettings] = useState<BackupSettings>(defaultBackupSettings);
  const [restoreHistory, setRestoreHistory] = useState<RestorePoint[]>([]);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);

  useEffect(() => {
    const storedBackups = localStorage.getItem(STORAGE_KEY);
    const storedSchedules = localStorage.getItem(SCHEDULES_KEY);
    const storedSettings = localStorage.getItem(SETTINGS_KEY);
    const storedRestores = localStorage.getItem(RESTORE_KEY);

    setBackups(storedBackups ? JSON.parse(storedBackups) : generateMockBackups());
    setSchedules(storedSchedules ? JSON.parse(storedSchedules) : generateMockSchedules());
    setSettings(storedSettings ? JSON.parse(storedSettings) : defaultBackupSettings);
    setRestoreHistory(storedRestores ? JSON.parse(storedRestores) : []);
  }, []);

  useEffect(() => {
    if (backups.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(backups));
    }
  }, [backups]);

  useEffect(() => {
    localStorage.setItem(SCHEDULES_KEY, JSON.stringify(schedules));
  }, [schedules]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  const createBackup = async (modules: string[], type: BackupRecord['type'], name?: string) => {
    setIsBackingUp(true);
    setCurrentProgress(0);

    const newBackup: BackupRecord = {
      id: `backup-${Date.now()}`,
      name: name || `${type.charAt(0).toUpperCase() + type.slice(1)} Backup`,
      createdAt: new Date(),
      size: 'Calculating...',
      type,
      status: 'in_progress',
      modules,
      createdBy: 'Admin',
      retentionDays: settings.defaultRetentionDays,
    };

    setBackups(prev => [newBackup, ...prev]);

    // Simulate backup progress
    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setCurrentProgress(i);
    }

    // Complete backup
    const sizes = ['156 MB', '289 MB', '512 MB', '1.2 GB', '2.4 GB'];
    const randomSize = sizes[Math.floor(Math.random() * sizes.length)];

    setBackups(prev => prev.map(b => 
      b.id === newBackup.id 
        ? { ...b, status: 'completed' as const, size: randomSize, checksum: Math.random().toString(36).substring(7) }
        : b
    ));

    setIsBackingUp(false);
    setCurrentProgress(0);
  };

  const deleteBackup = (id: string) => {
    setBackups(prev => prev.filter(b => b.id !== id));
  };

  const restoreBackup = async (backupId: string, modules: string[]) => {
    setIsRestoring(true);
    setCurrentProgress(0);

    // Simulate restore progress
    for (let i = 0; i <= 100; i += 5) {
      await new Promise(resolve => setTimeout(resolve, 150));
      setCurrentProgress(i);
    }

    const restorePoint: RestorePoint = {
      backupId,
      modules,
      restoredAt: new Date(),
      restoredBy: 'Admin',
      status: 'completed',
    };

    setRestoreHistory(prev => [restorePoint, ...prev]);
    setIsRestoring(false);
    setCurrentProgress(0);
  };

  const addSchedule = (schedule: Omit<BackupSchedule, 'id' | 'nextRun'>) => {
    const nextRun = calculateNextRun(schedule.frequency, schedule.time, schedule.dayOfWeek, schedule.dayOfMonth);
    const newSchedule: BackupSchedule = {
      ...schedule,
      id: `schedule-${Date.now()}`,
      nextRun,
    };
    setSchedules(prev => [...prev, newSchedule]);
  };

  const updateSchedule = (id: string, updates: Partial<BackupSchedule>) => {
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteSchedule = (id: string) => {
    setSchedules(prev => prev.filter(s => s.id !== id));
  };

  const updateSettings = (updates: Partial<BackupSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  };

  return (
    <BackupContext.Provider value={{
      backups,
      schedules,
      settings,
      restoreHistory,
      isBackingUp,
      isRestoring,
      currentProgress,
      createBackup,
      deleteBackup,
      restoreBackup,
      addSchedule,
      updateSchedule,
      deleteSchedule,
      updateSettings,
    }}>
      {children}
    </BackupContext.Provider>
  );
};

export const useBackup = () => {
  const context = useContext(BackupContext);
  if (!context) {
    throw new Error('useBackup must be used within a BackupProvider');
  }
  return context;
};

function calculateNextRun(frequency: string, time: string, dayOfWeek?: number, dayOfMonth?: number): Date {
  const [hours, minutes] = time.split(':').map(Number);
  const next = new Date();
  next.setHours(hours, minutes, 0, 0);

  if (next <= new Date()) {
    switch (frequency) {
      case 'hourly':
        next.setHours(next.getHours() + 1);
        break;
      case 'daily':
        next.setDate(next.getDate() + 1);
        break;
      case 'weekly':
        next.setDate(next.getDate() + 7);
        break;
      case 'monthly':
        next.setMonth(next.getMonth() + 1);
        break;
    }
  }

  return next;
}
