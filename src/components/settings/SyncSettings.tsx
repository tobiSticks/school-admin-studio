/**
 * Enhanced Sync Settings Component
 * Provides comprehensive synchronization controls with detailed status
 */

import React, { useState, useEffect } from 'react';
import { 
  RefreshCw, 
  Cloud, 
  CloudOff, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  Trash2,
  RotateCcw,
  Database,
  HardDrive,
  Activity,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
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
import { useOffline } from '@/contexts/OfflineContext';
import { ConflictResolutionDialog, useConflicts } from '@/components/sync';
import { toast } from '@/hooks/use-toast';

export function SyncSettings() {
  const { 
    isOnline, 
    syncStatus, 
    forceSync, 
    lastOnlineTime, 
    storageStats,
    refreshStorageStats,
    clearAllData,
    resetSyncErrors 
  } = useOffline();
  
  const { conflictCount, hasConflicts, isDialogOpen, setIsDialogOpen, refreshCount } = useConflicts();
  
  const [isSyncing, setIsSyncing] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  // Refresh stats when component mounts
  useEffect(() => {
    refreshStorageStats();
    refreshCount();
  }, [refreshStorageStats, refreshCount]);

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
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClearData = async () => {
    setIsClearing(true);
    try {
      await clearAllData();
    } finally {
      setIsClearing(false);
    }
  };

  const formatTimestamp = (timestamp: number | null) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const formatRelativeTime = (timestamp: number | null) => {
    if (!timestamp) return 'Unknown';
    const now = Date.now();
    const diffMs = now - timestamp;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 10) return 'Just now';
    if (diffSecs < 60) return `${diffSecs} seconds ago`;
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const getSyncProgress = () => {
    if (!syncStatus.isSyncing) return 100;
    if (syncStatus.pendingCount === 0) return 100;
    const total = syncStatus.pendingCount + syncStatus.syncedCount;
    return Math.round((syncStatus.syncedCount / total) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Connection Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {isOnline ? (
              <Cloud className="h-5 w-5 text-green-500" />
            ) : (
              <CloudOff className="h-5 w-5 text-yellow-500" />
            )}
            Connection Status
          </CardTitle>
          <CardDescription>
            Current network connectivity and sync status
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Network Status</p>
              <p className="text-sm text-muted-foreground">
                {isOnline ? 'Connected to the internet' : 'No internet connection'}
              </p>
            </div>
            <Badge 
              variant={isOnline ? "default" : "secondary"}
              className={isOnline ? "bg-green-500" : "bg-yellow-500"}
            >
              {isOnline ? 'Online' : 'Offline'}
            </Badge>
          </div>

          {!isOnline && lastOnlineTime && (
            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                Last online: {formatRelativeTime(lastOnlineTime)}
              </p>
            </div>
          )}

          {syncStatus.isSyncing && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Sync Progress</span>
                <span>{getSyncProgress()}%</span>
              </div>
              <Progress value={getSyncProgress()} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Sync Status Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Synchronization Status
          </CardTitle>
          <CardDescription>
            View sync history and pending changes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status Indicator */}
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
                <p className="font-medium">
                  {syncStatus.isSyncing
                    ? 'Synchronizing...'
                    : syncStatus.lastError
                    ? 'Sync Error'
                    : 'Synced'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {syncStatus.isSyncing
                    ? `Processing ${syncStatus.pendingCount} items...`
                    : syncStatus.lastError
                    ? 'Some items failed to sync'
                    : 'All data is up to date'}
                </p>
              </div>
            </div>
            {syncStatus.pendingCount > 0 && !syncStatus.isSyncing && (
              <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                {syncStatus.pendingCount} pending
              </Badge>
            )}
          </div>

          {/* Statistics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{syncStatus.syncedCount}</p>
              <p className="text-xs text-muted-foreground">Items Synced</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-600">{syncStatus.pendingCount}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-600">{syncStatus.failedCount}</p>
              <p className="text-xs text-muted-foreground">Failed</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{syncStatus.retryingCount || 0}</p>
              <p className="text-xs text-muted-foreground">Retrying</p>
            </div>
          </div>

          {/* Timestamps */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Last Sync Attempt</p>
              <p className="font-medium">{formatTimestamp(syncStatus.lastSyncTime)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Last Successful Sync</p>
              <p className="font-medium">{formatTimestamp(syncStatus.lastSuccessfulSync)}</p>
            </div>
          </div>

          {/* Error Display */}
          {syncStatus.lastError && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-red-700 dark:text-red-300">Sync Error</p>
                  <p className="text-sm text-red-600 dark:text-red-400">{syncStatus.lastError}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetSyncErrors}
                  className="text-red-600 hover:text-red-700"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Storage Stats Card */}
      {storageStats && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Local Storage
            </CardTitle>
            <CardDescription>
              Offline data stored on this device
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-muted/50 rounded-lg text-center">
                <HardDrive className="h-5 w-5 mx-auto mb-2 text-blue-500" />
                <p className="text-xl font-bold">{storageStats.syncQueueCount}</p>
                <p className="text-xs text-muted-foreground">Queue Items</p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg text-center">
                <Database className="h-5 w-5 mx-auto mb-2 text-green-500" />
                <p className="text-xl font-bold">{storageStats.cachedDataCount}</p>
                <p className="text-xs text-muted-foreground">Cached Items</p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg text-center">
                <Activity className="h-5 w-5 mx-auto mb-2 text-yellow-500" />
                <p className="text-xl font-bold">{storageStats.unsyncedChangesCount}</p>
                <p className="text-xs text-muted-foreground">Unsynced Changes</p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg text-center">
                <Cloud className="h-5 w-5 mx-auto mb-2 text-purple-500" />
                <p className="text-xl font-bold">{storageStats.moduleStatesCount}</p>
                <p className="text-xs text-muted-foreground">Module States</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Conflict Resolution Card */}
      {hasConflicts && (
        <Card className="border-yellow-200 dark:border-yellow-800 bg-yellow-50/50 dark:bg-yellow-900/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
              <AlertTriangle className="h-5 w-5" />
              Sync Conflicts
            </CardTitle>
            <CardDescription>
              Some data was modified both offline and on the server
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-2xl font-bold text-yellow-600">{conflictCount.unresolved}</p>
                <p className="text-sm text-muted-foreground">Unresolved conflict(s)</p>
              </div>
              <Button
                variant="outline"
                className="border-yellow-300 text-yellow-700 hover:bg-yellow-100 dark:border-yellow-700 dark:text-yellow-400 dark:hover:bg-yellow-900/30"
                onClick={() => setIsDialogOpen(true)}
              >
                <AlertTriangle className="mr-2 h-4 w-4" />
                Resolve Conflicts
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Conflict Resolution Dialog */}
      <ConflictResolutionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onResolved={refreshCount}
      />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Sync Actions
          </CardTitle>
          <CardDescription>
            Manually control data synchronization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Manual Sync */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="font-medium">Manual Sync</p>
              <p className="text-sm text-muted-foreground">
                Force synchronization of all pending data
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
          </div>

          {!isOnline && (
            <p className="text-sm text-yellow-600 dark:text-yellow-400">
              You're offline. Sync will be available when connection is restored.
            </p>
          )}

          <Separator />

          {/* Clear Data */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <p className="font-medium">Clear Offline Data</p>
              <p className="text-sm text-muted-foreground">
                Remove all locally cached data (use with caution)
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="destructive" 
                  disabled={isClearing}
                  className="w-full sm:w-auto"
                >
                  {isClearing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Clearing...
                    </>
                  ) : (
                    <>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Clear Data
                    </>
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Clear All Offline Data?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete all cached data, pending sync items, and offline changes. 
                    Any unsynced data will be lost. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleClearData} className="bg-red-600 hover:bg-red-700">
                    Clear All Data
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
