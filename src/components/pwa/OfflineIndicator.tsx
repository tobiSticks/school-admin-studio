/**
 * Enhanced Offline Indicator Component
 * Shows offline status, sync progress, and pending changes
 */

import { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, Check, AlertCircle, CloudOff, Cloud } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOnlineStatus, useSyncStatus } from '@/hooks/use-offline-data';
import { syncManager } from '@/lib/sync-manager';
import { getStorageStats } from '@/lib/offline-storage';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const syncStatus = useSyncStatus();
  const [showBanner, setShowBanner] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);
  const [storageStats, setStorageStats] = useState<{
    syncQueueCount: number;
    unsyncedChangesCount: number;
  } | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);

  // Load storage stats
  useEffect(() => {
    const loadStats = async () => {
      try {
        const stats = await getStorageStats();
        setStorageStats({
          syncQueueCount: stats.syncQueueCount,
          unsyncedChangesCount: stats.unsyncedChangesCount,
        });
      } catch (error) {
        console.error('Failed to load storage stats:', error);
      }
    };

    loadStats();
    const interval = setInterval(loadStats, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isOnline) {
      setShowBanner(true);
      setWasOffline(true);
      setIsMinimized(false);
    } else if (wasOffline) {
      // Show "back online" message briefly
      setTimeout(() => {
        if (syncStatus.pendingCount === 0) {
          setShowBanner(false);
          setWasOffline(false);
        }
      }, 3000);
    }
  }, [isOnline, wasOffline, syncStatus.pendingCount]);

  // Show banner if there are pending changes
  useEffect(() => {
    if (syncStatus.pendingCount > 0) {
      setShowBanner(true);
    }
  }, [syncStatus.pendingCount]);

  const hasPendingData = (storageStats?.syncQueueCount || 0) + (storageStats?.unsyncedChangesCount || 0) > 0;

  if (!showBanner && !hasPendingData) {
    return null;
  }

  const handleForceSync = async () => {
    await syncManager.forcSync();
  };

  const handleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  // Minimized indicator (small dot)
  if (isMinimized) {
    return (
      <button
        onClick={handleMinimize}
        className={cn(
          'fixed bottom-4 right-4 z-50 p-3 rounded-full shadow-lg transition-all duration-300',
          !isOnline
            ? 'bg-yellow-500 text-white'
            : syncStatus.isSyncing
            ? 'bg-blue-500 text-white animate-pulse'
            : hasPendingData
            ? 'bg-orange-500 text-white'
            : 'bg-green-500 text-white'
        )}
        aria-label="Expand offline indicator"
      >
        {!isOnline ? (
          <WifiOff className="h-5 w-5" />
        ) : syncStatus.isSyncing ? (
          <RefreshCw className="h-5 w-5 animate-spin" />
        ) : hasPendingData ? (
          <CloudOff className="h-5 w-5" />
        ) : (
          <Cloud className="h-5 w-5" />
        )}
      </button>
    );
  }

  return (
    <div
      className={cn(
        'fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-50',
        'rounded-lg shadow-lg border p-3 transition-all duration-300',
        !isOnline
          ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-600 dark:text-yellow-400'
          : syncStatus.isSyncing
          ? 'bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400'
          : hasPendingData
          ? 'bg-orange-500/10 border-orange-500/30 text-orange-600 dark:text-orange-400'
          : 'bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400'
      )}
    >
      <div className="flex items-center gap-3">
        {!isOnline ? (
          <WifiOff className="h-5 w-5 flex-shrink-0" />
        ) : syncStatus.isSyncing ? (
          <RefreshCw className="h-5 w-5 flex-shrink-0 animate-spin" />
        ) : hasPendingData ? (
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
        ) : (
          <Check className="h-5 w-5 flex-shrink-0" />
        )}

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">
            {!isOnline
              ? 'You are offline'
              : syncStatus.isSyncing
              ? 'Syncing changes...'
              : hasPendingData
              ? `${(storageStats?.syncQueueCount || 0) + (storageStats?.unsyncedChangesCount || 0)} pending changes`
              : 'All synced'}
          </p>
          <p className="text-xs opacity-75 truncate">
            {!isOnline
              ? 'Your work is being saved locally'
              : syncStatus.isSyncing
              ? `${syncStatus.syncedCount} items synced`
              : hasPendingData
              ? 'Will sync when possible'
              : 'You\'re all caught up'}
          </p>
        </div>

        <div className="flex items-center gap-1">
          {isOnline && hasPendingData && !syncStatus.isSyncing && (
            <button
              onClick={handleForceSync}
              className="p-2 rounded-md hover:bg-white/10 transition-colors"
              aria-label="Sync now"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          )}

          <button
            onClick={handleMinimize}
            className="p-2 rounded-md hover:bg-white/10 transition-colors"
            aria-label="Minimize"
          >
            {isOnline ? (
              <Wifi className="h-4 w-4 opacity-50" />
            ) : (
              <WifiOff className="h-4 w-4 opacity-50" />
            )}
          </button>
        </div>
      </div>

      {syncStatus.lastError && (
        <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
          <AlertCircle className="h-3 w-3" />
          {syncStatus.lastError}
        </p>
      )}

      {/* Progress bar during sync */}
      {syncStatus.isSyncing && syncStatus.pendingCount > 0 && (
        <div className="mt-2">
          <div className="h-1 bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-current transition-all duration-300"
              style={{ 
                width: `${Math.min(100, (syncStatus.syncedCount / (syncStatus.syncedCount + syncStatus.pendingCount)) * 100)}%` 
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
