/**
 * Offline Context Provider
 * Provides global offline state management across all modules
 */

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { isOnline, onNetworkChange, cacheData, getCachedData } from '@/lib/offline-storage';
import { syncManager, SyncStatus } from '@/lib/sync-manager';
import { toast } from '@/hooks/use-toast';

interface OfflineContextValue {
  isOnline: boolean;
  syncStatus: SyncStatus;
  lastOnlineTime: number | null;
  forceSync: () => Promise<void>;
  cacheModuleData: <T>(moduleKey: string, data: T, ttlMs?: number) => Promise<void>;
  getModuleData: <T>(moduleKey: string) => Promise<T | null>;
  registerOfflineHandler: (moduleKey: string, handler: OfflineHandler) => void;
  unregisterOfflineHandler: (moduleKey: string) => void;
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
  const [handlers, setHandlers] = useState<Map<string, OfflineHandler>>(new Map());

  // Network status monitoring
  useEffect(() => {
    const unsubscribe = onNetworkChange((newOnline) => {
      const wasOnline = online;
      setOnline(newOnline);

      if (newOnline) {
        setLastOnlineTime(Date.now());
        
        // Notify all handlers
        handlers.forEach((handler) => {
          handler.onOnline();
        });

        // Show toast when back online
        if (!wasOnline) {
          toast({
            title: "Connection Restored",
            description: "You're back online. Syncing your data...",
          });
        }
      } else {
        // Notify all handlers
        handlers.forEach((handler) => {
          handler.onOffline();
        });

        // Show toast when going offline
        if (wasOnline) {
          toast({
            title: "You're Offline",
            description: "Don't worry, your work is being saved locally.",
            variant: "destructive",
          });
        }
      }
    });

    return unsubscribe;
  }, [online, handlers]);

  // Sync status monitoring
  useEffect(() => {
    const unsubscribe = syncManager.subscribe((status) => {
      setSyncStatus(status);

      // When sync completes, notify handlers
      if (!status.isSyncing && status.syncedCount > 0) {
        handlers.forEach((handler) => {
          handler.onSync();
        });
      }
    });

    return unsubscribe;
  }, [handlers]);

  const forceSync = useCallback(async () => {
    if (!online) {
      toast({
        title: "Cannot Sync",
        description: "You're offline. Sync will happen automatically when connected.",
        variant: "destructive",
      });
      return;
    }
    await syncManager.forcSync();
  }, [online]);

  const cacheModuleData = useCallback(async <T,>(
    moduleKey: string,
    data: T,
    ttlMs: number = 24 * 60 * 60 * 1000 // 24 hours default
  ): Promise<void> => {
    await cacheData(`module:${moduleKey}`, data, ttlMs);
  }, []);

  const getModuleData = useCallback(async <T,>(moduleKey: string): Promise<T | null> => {
    return getCachedData<T>(`module:${moduleKey}`);
  }, []);

  const registerOfflineHandler = useCallback((moduleKey: string, handler: OfflineHandler) => {
    setHandlers((prev) => new Map(prev).set(moduleKey, handler));
  }, []);

  const unregisterOfflineHandler = useCallback((moduleKey: string) => {
    setHandlers((prev) => {
      const newMap = new Map(prev);
      newMap.delete(moduleKey);
      return newMap;
    });
  }, []);

  const value: OfflineContextValue = {
    isOnline: online,
    syncStatus,
    lastOnlineTime,
    forceSync,
    cacheModuleData,
    getModuleData,
    registerOfflineHandler,
    unregisterOfflineHandler,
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

  useEffect(() => {
    if (options) {
      context.registerOfflineHandler(moduleKey, {
        onOffline: options.onOffline || (() => {}),
        onOnline: options.onOnline || (() => {}),
        onSync: options.onSync || (async () => {}),
      });

      return () => {
        context.unregisterOfflineHandler(moduleKey);
      };
    }
  }, [moduleKey, options, context]);

  return {
    isOnline: context.isOnline,
    syncStatus: context.syncStatus,
    cacheData: <T,>(data: T, ttlMs?: number) => context.cacheModuleData(moduleKey, data, ttlMs),
    getData: <T,>() => context.getModuleData<T>(moduleKey),
    forceSync: context.forceSync,
  };
}
