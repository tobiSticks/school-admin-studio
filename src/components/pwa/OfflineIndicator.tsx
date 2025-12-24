/**
 * Offline Indicator Component
 * Shows when the user is offline and sync status
 */

import { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, Check, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOnlineStatus, useSyncStatus } from '@/hooks/use-offline-data';
import { syncManager } from '@/lib/sync-manager';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const syncStatus = useSyncStatus();
  const [showBanner, setShowBanner] = useState(false);
  const [wasOffline, setWasOffline] = useState(false);

  useEffect(() => {
    if (!isOnline) {
      setShowBanner(true);
      setWasOffline(true);
    } else if (wasOffline) {
      // Show "back online" message briefly
      setTimeout(() => {
        setShowBanner(false);
        setWasOffline(false);
      }, 3000);
    }
  }, [isOnline, wasOffline]);

  if (!showBanner && syncStatus.pendingCount === 0) {
    return null;
  }

  const handleForceSync = async () => {
    await syncManager.forcSync();
  };

  return (
    <div
      className={cn(
        'fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 z-50',
        'rounded-lg shadow-lg border p-3 transition-all duration-300',
        !isOnline
          ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-600 dark:text-yellow-400'
          : syncStatus.pendingCount > 0
          ? 'bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400'
          : 'bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400'
      )}
    >
      <div className="flex items-center gap-3">
        {!isOnline ? (
          <WifiOff className="h-5 w-5 flex-shrink-0" />
        ) : syncStatus.isSyncing ? (
          <RefreshCw className="h-5 w-5 flex-shrink-0 animate-spin" />
        ) : syncStatus.pendingCount > 0 ? (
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
              : syncStatus.pendingCount > 0
              ? `${syncStatus.pendingCount} pending changes`
              : 'Back online'}
          </p>
          <p className="text-xs opacity-75 truncate">
            {!isOnline
              ? 'Changes will sync when connected'
              : syncStatus.isSyncing
              ? 'Please wait...'
              : syncStatus.pendingCount > 0
              ? 'Click to sync now'
              : 'All changes synced'}
          </p>
        </div>

        {isOnline && syncStatus.pendingCount > 0 && !syncStatus.isSyncing && (
          <button
            onClick={handleForceSync}
            className="p-2 rounded-md hover:bg-white/10 transition-colors"
            aria-label="Sync now"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        )}

        {isOnline && (
          <Wifi className="h-4 w-4 flex-shrink-0 opacity-50" />
        )}
      </div>

      {syncStatus.lastError && (
        <p className="text-xs text-red-500 mt-2">
          Error: {syncStatus.lastError}
        </p>
      )}
    </div>
  );
}
