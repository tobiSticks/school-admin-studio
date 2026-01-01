/**
 * Enhanced Offline Context Provider
 * Provides robust global offline state management across all modules
 */

import React, { createContext, useContext, useEffect, useState, useCallback, useRef, ReactNode } from 'react';
import { isOnline, onNetworkChange, cacheData, getCachedData, getStorageStats, clearAllOfflineData } from '@/lib/offline-storage';
import { syncManager, SyncStatus } from '@/lib/sync-manager';
import { toast } from '@/hooks/use-toast';

interface StorageStats {
  syncQueueCount: number;
  cachedDataCount: number;
  unsyncedChangesCount: number;
  moduleStatesCount: number;
}

interface OfflineContextValue {
  isOnline: boolean;
  syncStatus: SyncStatus;
  lastOnlineTime: number | null;
  storageStats: StorageStats | null;
  forceSync: () => Promise<void>;
  cacheModuleData: <T>(moduleKey: string, data: T, ttlMs?: number) => Promise<void>;
  getModuleData: <T>(moduleKey: string) => Promise<T | null>;
  registerOfflineHandler: (moduleKey: string, handler: OfflineHandler) => void;
  unregisterOfflineHandler: (moduleKey: string) => void;
  refreshStorageStats: () => Promise<void>;
  clearAllData: () => Promise<void>;
  resetSyncErrors: () => void;
}

interface OfflineHandler {
  onOffline: () => void;
  onOnline: () => void;
  onSync: () => Promise<void>;
}

const OfflineContext = createContext<OfflineContextValue | null>(null);

interface OfflineProviderProps {
  children: ReactNode;
}

export function OfflineProvider({ children }: OfflineProviderProps) {
  const [online, setOnline] = useState(isOnline());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(syncManager.getStatus());
  const [lastOnlineTime, setLastOnlineTime] = useState<number | null>(
    online ? Date.now() : null
  );
  const [storageStats, setStorageStats] = useState<StorageStats | null>(null);
  const handlersRef = useRef<Map<string, OfflineHandler>>(new Map());
  const toastShownRef = useRef<{ offline: boolean; online: boolean }>({ offline: false, online: false });

  // Refresh storage stats
  const refreshStorageStats = useCallback(async () => {
    try {
      const stats = await getStorageStats();
      setStorageStats(stats);
    } catch (error) {
      console.error('[OfflineContext] Failed to get storage stats:', error);
    }
  }, []);

  // Initial stats load
  useEffect(() => {
    refreshStorageStats();
    
    // Refresh stats periodically
    const interval = setInterval(refreshStorageStats, 10000);
    return () => clearInterval(interval);
  }, [refreshStorageStats]);

  // Network status monitoring with debounce
  useEffect(() => {
    let debounceTimeout: ReturnType<typeof setTimeout> | null = null;
    
    const unsubscribe = onNetworkChange((newOnline) => {
      // Debounce rapid network changes
      if (debounceTimeout) {
        clearTimeout(debounceTimeout);
      }
      
      debounceTimeout = setTimeout(() => {
        const wasOnline = online;
        setOnline(newOnline);

        if (newOnline) {
          setLastOnlineTime(Date.now());
          
          // Notify all handlers
          handlersRef.current.forEach((handler, key) => {
            try {
              handler.onOnline();
            } catch (error) {
              console.error(`[OfflineContext] Handler ${key} onOnline error:`, error);
            }
          });

          // Show toast when back online (only once)
          if (!wasOnline && !toastShownRef.current.online) {
            toastShownRef.current.online = true;
            toastShownRef.current.offline = false;
            toast({
              title: "Connection Restored",
              description: "You're back online. Syncing your data...",
            });
          }
        } else {
          // Notify all handlers
          handlersRef.current.forEach((handler, key) => {
            try {
              handler.onOffline();
            } catch (error) {
              console.error(`[OfflineContext] Handler ${key} onOffline error:`, error);
            }
          });

          // Show toast when going offline (only once)
          if (wasOnline && !toastShownRef.current.offline) {
            toastShownRef.current.offline = true;
            toastShownRef.current.online = false;
            toast({
              title: "You're Offline",
              description: "Don't worry, your work is being saved locally.",
              variant: "destructive",
            });
          }
        }
      }, 500); // 500ms debounce
    });

    return () => {
      unsubscribe();
      if (debounceTimeout) {
        clearTimeout(debounceTimeout);
      }
    };
  }, [online]);

  // Sync status monitoring
  useEffect(() => {
    const unsubscribe = syncManager.subscribe((status) => {
      setSyncStatus(status);

      // When sync completes successfully, notify handlers and refresh stats
      if (!status.isSyncing && status.syncedCount > 0) {
        handlersRef.current.forEach((handler, key) => {
          try {
            handler.onSync().catch((error) => {
              console.error(`[OfflineContext] Handler ${key} onSync error:`, error);
            });
          } catch (error) {
            console.error(`[OfflineContext] Handler ${key} onSync error:`, error);
          }
        });
        
        refreshStorageStats();
      }
    });

    return unsubscribe;
  }, [refreshStorageStats]);

  const forceSync = useCallback(async () => {
    if (!online) {
      toast({
        title: "Cannot Sync",
        description: "You're offline. Sync will happen automatically when connected.",
        variant: "destructive",
      });
      return;
    }

    try {
      const result = await syncManager.forceSync();
      
      if (result.success) {
        toast({
          title: "Sync Complete",
          description: `Successfully synced ${result.syncedItems} item(s).`,
        });
      } else if (result.failedItems > 0) {
        toast({
          title: "Sync Partially Complete",
          description: `Synced ${result.syncedItems} items, ${result.failedItems} failed.`,
          variant: "destructive",
        });
      }
      
      await refreshStorageStats();
    } catch (error) {
      console.error('[OfflineContext] Force sync failed:', error);
      toast({
        title: "Sync Failed",
        description: "An error occurred during synchronization.",
        variant: "destructive",
      });
    }
  }, [online, refreshStorageStats]);

  const cacheModuleData = useCallback(async <T,>(
    moduleKey: string,
    data: T,
    ttlMs: number = 24 * 60 * 60 * 1000 // 24 hours default
  ): Promise<void> => {
    try {
      await cacheData(`module:${moduleKey}`, data, ttlMs);
    } catch (error) {
      console.error(`[OfflineContext] Failed to cache data for ${moduleKey}:`, error);
    }
  }, []);

  const getModuleData = useCallback(async <T,>(moduleKey: string): Promise<T | null> => {
    try {
      return await getCachedData<T>(`module:${moduleKey}`);
    } catch (error) {
      console.error(`[OfflineContext] Failed to get cached data for ${moduleKey}:`, error);
      return null;
    }
  }, []);

  const registerOfflineHandler = useCallback((moduleKey: string, handler: OfflineHandler) => {
    handlersRef.current.set(moduleKey, handler);
  }, []);

  const unregisterOfflineHandler = useCallback((moduleKey: string) => {
    handlersRef.current.delete(moduleKey);
  }, []);

  const clearAllData = useCallback(async () => {
    try {
      await clearAllOfflineData();
      await refreshStorageStats();
      toast({
        title: "Data Cleared",
        description: "All offline data has been cleared.",
      });
    } catch (error) {
      console.error('[OfflineContext] Failed to clear all data:', error);
      toast({
        title: "Error",
        description: "Failed to clear offline data.",
        variant: "destructive",
      });
    }
  }, [refreshStorageStats]);

  const resetSyncErrors = useCallback(() => {
    syncManager.resetFailureCount();
    toast({
      title: "Errors Reset",
      description: "Sync error count has been reset. Automatic sync will resume.",
    });
  }, []);

  const value: OfflineContextValue = {
    isOnline: online,
    syncStatus,
    lastOnlineTime,
    storageStats,
    forceSync,
    cacheModuleData,
    getModuleData,
    registerOfflineHandler,
    unregisterOfflineHandler,
    refreshStorageStats,
    clearAllData,
    resetSyncErrors,
  };

  return (
    <OfflineContext.Provider value={value}>
      {children}
    </OfflineContext.Provider>
  );
}

export function useOffline(): OfflineContextValue {
  const context = useContext(OfflineContext);
  if (!context) {
    throw new Error('useOffline must be used within an OfflineProvider');
  }
  return context;
}

// Hook for module-specific offline handling
export function useModuleOffline(moduleKey: string, options?: {
  onOffline?: () => void;
  onOnline?: () => void;
  onSync?: () => Promise<void>;
}) {
  const context = useOffline();
  const optionsRef = useRef(options);
  
  // Update ref when options change
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  useEffect(() => {
    const currentOptions = optionsRef.current;
    if (currentOptions) {
      context.registerOfflineHandler(moduleKey, {
        onOffline: currentOptions.onOffline || (() => {}),
        onOnline: currentOptions.onOnline || (() => {}),
        onSync: currentOptions.onSync || (async () => {}),
      });

      return () => {
        context.unregisterOfflineHandler(moduleKey);
      };
    }
  }, [moduleKey, context]);

  return {
    isOnline: context.isOnline,
    syncStatus: context.syncStatus,
    storageStats: context.storageStats,
    cacheData: <T,>(data: T, ttlMs?: number) => context.cacheModuleData(moduleKey, data, ttlMs),
    getData: <T,>() => context.getModuleData<T>(moduleKey),
    forceSync: context.forceSync,
  };
}
