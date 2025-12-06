import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { 
  Bell, BookOpen, DollarSign, UserCheck, MessageSquare, 
  Settings, Megaphone, FileText, GraduationCap, Wallet, Calendar,
  Archive, Trash2, Check, ExternalLink, AlertTriangle, AlertCircle, Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';
import { Notification, NotificationType, NotificationPriority } from '../types';
import { cn } from '@/lib/utils';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onArchive: (id: string) => void;
  onDelete: (id: string) => void;
}

const typeIcons: Record<NotificationType, React.ElementType> = {
  academic: BookOpen,
  finance: DollarSign,
  attendance: UserCheck,
  communication: MessageSquare,
  system: Settings,
  announcement: Megaphone,
  assignment: FileText,
  exam: GraduationCap,
  fee: Wallet,
  event: Calendar,
};

const typeColors: Record<NotificationType, string> = {
  academic: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  finance: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  attendance: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
  communication: 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
  system: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
  announcement: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  assignment: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
  exam: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  fee: 'bg-green-500/10 text-green-500 border-green-500/20',
  event: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
};

const priorityConfig: Record<NotificationPriority, { icon: React.ElementType; color: string; label: string }> = {
  low: { icon: Info, color: 'text-muted-foreground', label: 'Low' },
  medium: { icon: Bell, color: 'text-blue-500', label: 'Medium' },
  high: { icon: AlertTriangle, color: 'text-amber-500', label: 'High' },
  urgent: { icon: AlertCircle, color: 'text-destructive', label: 'Urgent' },
};

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onMarkAsRead,
  onArchive,
  onDelete,
}) => {
  const navigate = useNavigate();
  const Icon = typeIcons[notification.type] || Bell;
  const PriorityIcon = priorityConfig[notification.priority].icon;
  const isUnread = notification.status === 'unread';
  const isArchived = notification.status === 'archived';

  const handleClick = () => {
    if (isUnread) {
      onMarkAsRead(notification.id);
    }
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
  };

  return (
    <div
      className={cn(
        'group relative flex gap-4 p-4 rounded-xl border transition-all duration-300 cursor-pointer',
        isUnread 
          ? 'bg-primary/5 border-primary/20 hover:bg-primary/10' 
          : 'bg-card border-border hover:bg-accent/50',
        isArchived && 'opacity-60'
      )}
      onClick={handleClick}
    >
      {/* Unread indicator */}
      {isUnread && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full" />
      )}

      {/* Icon */}
      <div className={cn('flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center border', typeColors[notification.type])}>
        <Icon className="w-5 h-5" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className={cn('font-semibold text-sm', isUnread && 'text-foreground')}>
                {notification.title}
              </h4>
              <Badge variant="outline" className={cn('text-xs capitalize', typeColors[notification.type])}>
                {notification.type}
              </Badge>
              <div className={cn('flex items-center gap-1', priorityConfig[notification.priority].color)}>
                <PriorityIcon className="w-3 h-3" />
                <span className="text-xs">{priorityConfig[notification.priority].label}</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
              {notification.message}
            </p>
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              {notification.senderName && (
                <span>From: {notification.senderName}</span>
              )}
              <span>•</span>
              <span>{formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {notification.actionUrl && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(notification.actionUrl!);
                }}
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {isUnread && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onMarkAsRead(notification.id); }}>
                    <Check className="w-4 h-4 mr-2" />
                    Mark as read
                  </DropdownMenuItem>
                )}
                {!isArchived && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onArchive(notification.id); }}>
                    <Archive className="w-4 h-4 mr-2" />
                    Archive
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem 
                  onClick={(e) => { e.stopPropagation(); onDelete(notification.id); }}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
};
