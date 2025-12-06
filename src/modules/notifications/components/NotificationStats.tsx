import React from 'react';
import { Bell, Mail, Archive, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { NotificationStats as Stats } from '../types';
import { cn } from '@/lib/utils';

interface NotificationStatsProps {
  stats: Stats;
}

export const NotificationStatsComponent: React.FC<NotificationStatsProps> = ({ stats }) => {
  const statCards = [
    {
      label: 'Total',
      value: stats.total,
      icon: Bell,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      label: 'Unread',
      value: stats.unread,
      icon: Mail,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      label: 'Urgent',
      value: stats.byPriority.urgent + stats.byPriority.high,
      icon: AlertTriangle,
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
    },
    {
      label: 'Archived',
      value: stats.archived,
      icon: Archive,
      color: 'text-muted-foreground',
      bgColor: 'bg-muted',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {statCards.map((stat) => (
        <Card key={stat.label} className="border-border/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', stat.bgColor)}>
                <stat.icon className={cn('w-5 h-5', stat.color)} />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
