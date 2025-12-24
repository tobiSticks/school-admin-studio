/**
 * Sync Settings Component
 * Provides manual synchronization controls for offline data
 */

import React, { useState } from 'react';
import { RefreshCw, Cloud, CloudOff, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useOffline } from '@/contexts/OfflineContext';
import { toast } from '@/hooks/use-toast';

export function SyncSettings() {
  const { isOnline, syncStatus, forceSync, lastOnlineTime } = useOffline();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleManualSync = async () => {
    if (!isOnline) {
      toast({
        title: "Cannot Sync",
        description: "You are currently offline. Sync will happen automatically when connection is restored.",
        variant: "destructive",
      });
      return;
    }

    setIsSyncing(true);
    try {
      await forceSync();
      toast({
        title: "Sync Complete",
        description: "All offline data has been synchronized successfully.",
      });
    } catch (error) {
      toast({
        title: "Sync Failed",
        description: "There was an error syncing your data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const formatLastSync = (timestamp: number | null) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const formatLastOnline = (timestamp: number | null) => {
    if (!timestamp) return 'Unknown';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cloud className="h-5 w-5" />
          Data Synchronization
        </CardTitle>
        <CardDescription>
          Manage offline data and synchronization settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Connection Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isOnline ? (
              <Cloud className="h-5 w-5 text-green-500" />
            ) : (
              <CloudOff className="h-5 w-5 text-yellow-500" />
            )}
            <div>
              <p className="font-medium">Connection Status</p>
              <p className="text-sm text-muted-foreground">
                {isOnline ? 'Connected to the internet' : 'Currently offline'}
              </p>
            </div>
          </div>
          <Badge variant={isOnline ? "default" : "secondary"}>
            {isOnline ? 'Online' : 'Offline'}
          </Badge>
        </div>

        <Separator />

        {/* Sync Status */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {syncStatus.isSyncing ? (
                <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
              ) : syncStatus.lastError ? (
                <AlertCircle className="h-5 w-5 text-red-500" />
              ) : (
                <CheckCircle2 className="h-5 w-5 text-green-500" />
              )}
              <div>
                <p className="font-medium">Sync Status</p>
                <p className="text-sm text-muted-foreground">
                  {syncStatus.isSyncing
                    ? 'Synchronizing data...'
                    : syncStatus.lastError
                    ? 'Last sync had errors'
                    : 'All data synchronized'}
                </p>
              </div>
            </div>
            {syncStatus.pendingCount > 0 && (
              <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                {syncStatus.pendingCount} pending
              </Badge>
            )}
          </div>

          {/* Sync Statistics */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
            <div>
              <p className="text-sm text-muted-foreground">Last Sync</p>
              <p className="font-medium">{formatLastSync(syncStatus.lastSyncTime)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Online</p>
              <p className="font-medium">{formatLastOnline(lastOnlineTime)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Items Synced</p>
              <p className="font-medium">{syncStatus.syncedCount}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Failed Items</p>
              <p className="font-medium text-red-600">{syncStatus.failedCount}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Manual Sync Button */}
        <div className="space-y-3">
          <div>
            <p className="font-medium">Manual Synchronization</p>
            <p className="text-sm text-muted-foreground">
              Force sync all offline data to the server. This is useful if automatic sync didn't complete.
            </p>
          </div>
          <Button
            onClick={handleManualSync}
            disabled={!isOnline || isSyncing || syncStatus.isSyncing}
            className="w-full sm:w-auto"
          >
            {isSyncing || syncStatus.isSyncing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Sync Now
              </>
            )}
          </Button>
          {!isOnline && (
            <p className="text-sm text-yellow-600">
              You're offline. Sync will be available when connection is restored.
            </p>
          )}
        </div>

        {/* Last Error Display */}
        {syncStatus.lastError && (
          <>
            <Separator />
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-red-500 mt-0.5" />
                <div>
                  <p className="font-medium text-red-700">Last Sync Error</p>
                  <p className="text-sm text-red-600">{syncStatus.lastError}</p>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
