export interface BackupRecord {
  id: string;
  name: string;
  createdAt: Date;
  size: string;
  type: 'full' | 'incremental' | 'differential';
  status: 'completed' | 'in_progress' | 'failed' | 'scheduled';
  modules: string[];
  createdBy: string;
  retentionDays: number;
  checksum?: string;
  notes?: string;
}

export interface BackupSchedule {
  id: string;
  name: string;
  frequency: 'hourly' | 'daily' | 'weekly' | 'monthly';
  type: 'full' | 'incremental' | 'differential';
  modules: string[];
  time: string;
  dayOfWeek?: number;
  dayOfMonth?: number;
  enabled: boolean;
  retentionDays: number;
  lastRun?: Date;
  nextRun: Date;
}

export interface RestorePoint {
  backupId: string;
  modules: string[];
  restoredAt: Date;
  restoredBy: string;
  status: 'completed' | 'in_progress' | 'failed';
}

export interface BackupSettings {
  autoBackupEnabled: boolean;
  defaultRetentionDays: number;
  maxBackups: number;
  compressionEnabled: boolean;
  encryptionEnabled: boolean;
  notifyOnComplete: boolean;
  notifyOnFailure: boolean;
  storageLocation: 'local' | 'cloud';
}

export const AVAILABLE_MODULES = [
  { id: 'students', name: 'Students', icon: 'Users' },
  { id: 'staff', name: 'Staff & HR', icon: 'UserCog' },
  { id: 'academics', name: 'Academics', icon: 'GraduationCap' },
  { id: 'finance', name: 'Finance', icon: 'DollarSign' },
  { id: 'attendance', name: 'Attendance', icon: 'Calendar' },
  { id: 'library', name: 'Library', icon: 'BookOpen' },
  { id: 'inventory', name: 'Inventory', icon: 'Package' },
  { id: 'transport', name: 'Transport', icon: 'Bus' },
  { id: 'hostel', name: 'Hostel', icon: 'Home' },
  { id: 'communication', name: 'Communication', icon: 'MessageSquare' },
  { id: 'settings', name: 'Settings', icon: 'Settings' },
] as const;

export const defaultBackupSettings: BackupSettings = {
  autoBackupEnabled: true,
  defaultRetentionDays: 30,
  maxBackups: 50,
  compressionEnabled: true,
  encryptionEnabled: true,
  notifyOnComplete: true,
  notifyOnFailure: true,
  storageLocation: 'local',
};
