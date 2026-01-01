export type NotificationType = 
  | 'academic' 
  | 'finance' 
  | 'attendance' 
  | 'communication' 
  | 'system' 
  | 'announcement' 
  | 'assignment' 
  | 'exam' 
  | 'fee' 
  | 'event';

export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';

export type NotificationStatus = 'unread' | 'read' | 'archived';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  status: NotificationStatus;
  createdAt: string;
  readAt?: string;
  archivedAt?: string;
  senderId?: string;
  senderName?: string;
  senderRole?: string;
  actionUrl?: string;
  actionLabel?: string;
  metadata?: Record<string, any>;
}

export interface NotificationPreferences {
  emailEnabled: boolean;
  smsEnabled: boolean;
  pushEnabled: boolean;
  soundEnabled: boolean;
  desktopEnabled: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  categoryPreferences: {
    [key in NotificationType]: {
      email: boolean;
      sms: boolean;
      push: boolean;
    };
  };
}

export interface NotificationFilters {
  type?: NotificationType;
  priority?: NotificationPriority;
  status?: NotificationStatus;
  dateFrom?: string;
  dateTo?: string;
  searchQuery?: string;
}

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  archived: number;
  byType: Record<NotificationType, number>;
  byPriority: Record<NotificationPriority, number>;
}
