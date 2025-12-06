import React from 'react';
import { Bell, Inbox } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { NotificationItem } from './NotificationItem';
import { Notification } from '../types';

interface NotificationListProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onMarkAsRead,
  onArchive,
  onDelete,
}) => {
  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Inbox className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">No notifications</h3>
        <p className="text-muted-foreground text-sm mt-1">
          You're all caught up! Check back later for new updates.
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[calc(100vh-400px)] min-h-[400px]">
      <div className="space-y-3 pr-4">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onMarkAsRead={onMarkAsRead}
            onArchive={onArchive}
            onDelete={onDelete}
          />
        ))}
      </div>
    </ScrollArea>
  );
};
