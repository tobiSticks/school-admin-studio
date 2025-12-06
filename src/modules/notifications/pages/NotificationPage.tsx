import React, { useState } from 'react';
import { Bell, Settings, CheckCheck, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useNotifications } from '../contexts/NotificationContext';
import { NotificationList } from '../components/NotificationList';
import { NotificationFiltersComponent } from '../components/NotificationFilters';
import { NotificationStatsComponent } from '../components/NotificationStats';
import { NotificationSettings } from '../components/NotificationSettings';
import { toast } from '@/hooks/use-toast';

export const NotificationPage: React.FC = () => {
  const {
    stats,
    filters,
    preferences,
    loading,
    markAsRead,
    markAllAsRead,
    archiveNotification,
    deleteNotification,
    clearAllNotifications,
    updateFilters,
    resetFilters,
    updatePreferences,
    getFilteredNotifications,
  } = useNotifications();

  const [activeTab, setActiveTab] = useState('all');

  const filteredNotifications = getFilteredNotifications();

  const handleMarkAsRead = (id: string) => {
    markAsRead(id);
    toast({ title: 'Marked as read', description: 'Notification marked as read' });
  };

  const handleArchive = (id: string) => {
    archiveNotification(id);
    toast({ title: 'Archived', description: 'Notification archived' });
  };

  const handleDelete = (id: string) => {
    deleteNotification(id);
    toast({ title: 'Deleted', description: 'Notification deleted', variant: 'destructive' });
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
    toast({ title: 'All marked as read', description: 'All notifications marked as read' });
  };

  const handleClearAll = () => {
    clearAllNotifications();
    toast({ title: 'Cleared', description: 'All notifications cleared', variant: 'destructive' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Bell className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Notifications</h1>
                <p className="text-muted-foreground text-sm">
                  Manage your notifications and preferences
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleMarkAllAsRead} disabled={stats.unread === 0}>
                <CheckCheck className="w-4 h-4 mr-2" />
                Mark All Read
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" disabled={stats.total === 0}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear all notifications?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all your notifications. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClearAll} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                      Clear All
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-6">
        {/* Stats */}
        <NotificationStatsComponent stats={stats} />

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="all" className="gap-2">
              <Bell className="w-4 h-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="settings" className="gap-2">
              <Settings className="w-4 h-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6 space-y-6">
            {/* Filters */}
            <NotificationFiltersComponent
              filters={filters}
              onFilterChange={updateFilters}
              onReset={resetFilters}
            />

            {/* Notification List */}
            <NotificationList
              notifications={filteredNotifications}
              onMarkAsRead={handleMarkAsRead}
              onArchive={handleArchive}
              onDelete={handleDelete}
            />
          </TabsContent>

          <TabsContent value="settings" className="mt-6">
            <NotificationSettings
              preferences={preferences}
              onUpdate={updatePreferences}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
