/**
 * Offline Module Wrapper
 * HOC that automatically adds offline capabilities to any module
 * 
 * Usage:
 * 1. Wrap your module component with withOfflineSupport
 * 2. Use the provided offline hooks and utilities
 * 
 * Example:
 * const MyModule = withOfflineSupport('my-module', MyModuleComponent);
 */

import React, { useEffect, useCallback, useState, ComponentType } from 'react';
import { useModuleOffline } from '@/contexts/OfflineContext';
import { saveOfflineChange, addToSyncQueue } from '@/lib/offline-storage';
import { storeConflict, detectConflict } from '@/lib/conflict-resolution';
import { toast } from '@/hooks/use-toast';

export interface OfflineModuleProps {
  isOnline: boolean;
  isSyncing: boolean;
  pendingChanges: number;
  // Data operations with offline support
  saveData: <T>(collection: string, data: T, id?: string) => Promise<string>;
  updateData: <T>(collection: string, id: string, data: T) => Promise<void>;
  deleteData: (collection: string, id: string) => Promise<void>;
  // Cache operations
  cacheData: <T>(data: T, ttlMs?: number) => Promise<void>;
  getCachedData: <T>() => Promise<T | null>;
  // Sync trigger
  triggerSync: () => Promise<void>;
  // Conflict handling
  checkForConflict: <T>(localData: T, serverData: T, localTimestamp: number) => boolean;
  reportConflict: <T>(
    entityId: string,
    entityType: string,
    collection: string,
    localVersion: T,
    serverVersion: T,
    localTimestamp: number,
    serverTimestamp: number
  ) => Promise<string>;
}

interface OfflineModuleConfig {
  // API base path for this module
  apiBasePath?: string;
  // Whether to show offline indicator within the module
  showOfflineIndicator?: boolean;
  // Custom sync handler
  onSync?: () => Promise<void>;
  // Custom offline handler
  onOffline?: () => void;
  // Custom online handler
  onOnline?: () => void;
  // Auto-save interval (ms) - 0 to disable
  autoSaveInterval?: number;
}

/**
 * Higher-Order Component that adds offline support to any module
 */
export function withOfflineSupport<P extends object>(
  moduleKey: string,
  WrappedComponent: ComponentType<P & OfflineModuleProps>,
  config: OfflineModuleConfig = {}
) {
  const {
    apiBasePath = `/api/${moduleKey}`,
    showOfflineIndicator = true,
    onSync,
    onOffline,
    onOnline,
    autoSaveInterval = 0,
  } = config;

  return function OfflineEnabledComponent(props: P) {
    const {
      isOnline,
      syncStatus,
      cacheData: cacheModuleData,
      getData: getModuleData,
      forceSync,
    } = useModuleOffline(moduleKey, {
      onOffline: () => {
        onOffline?.();
        if (showOfflineIndicator) {
          console.log(`[${moduleKey}] Module went offline`);
        }
      },
      onOnline: () => {
        onOnline?.();
        if (showOfflineIndicator) {
          console.log(`[${moduleKey}] Module back online`);
        }
      },
      onSync: async () => {
        await onSync?.();
        console.log(`[${moduleKey}] Module sync completed`);
      },
    });

    const [pendingChanges, setPendingChanges] = useState(0);

    // Save data with offline support
    const saveData = useCallback(async <T,>(
      collection: string,
      data: T,
      id?: string
    ): Promise<string> => {
      const entityId = id || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const dataWithMeta = {
        ...data,
        id: entityId,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      if (isOnline) {
        // Try to save to server
        try {
          const response = await fetch(`${apiBasePath}/${collection}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataWithMeta),
          });

          if (!response.ok) {
            throw new Error('Failed to save to server');
          }

          return entityId;
        } catch (error) {
          console.warn(`[${moduleKey}] Server save failed, saving offline:`, error);
        }
      }

      // Save offline
      await saveOfflineChange(collection, dataWithMeta, 'create', moduleKey);
      await addToSyncQueue({
        action: 'create',
        endpoint: `${apiBasePath}/${collection}`,
        data: dataWithMeta,
        maxRetries: 3,
        moduleKey,
      });

      setPendingChanges(prev => prev + 1);
      return entityId;
    }, [isOnline, apiBasePath, moduleKey]);

    // Update data with offline support
    const updateData = useCallback(async <T,>(
      collection: string,
      id: string,
      data: T
    ): Promise<void> => {
      const dataWithMeta = {
        ...data,
        id,
        updatedAt: Date.now(),
      };

      if (isOnline) {
        try {
          const response = await fetch(`${apiBasePath}/${collection}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dataWithMeta),
          });

          if (!response.ok) {
            throw new Error('Failed to update on server');
          }

          return;
        } catch (error) {
          console.warn(`[${moduleKey}] Server update failed, saving offline:`, error);
        }
      }

      // Save offline
      await saveOfflineChange(collection, dataWithMeta, 'update', moduleKey);
      await addToSyncQueue({
        action: 'update',
        endpoint: `${apiBasePath}/${collection}/${id}`,
        data: dataWithMeta,
        maxRetries: 3,
        moduleKey,
      });

      setPendingChanges(prev => prev + 1);
    }, [isOnline, apiBasePath, moduleKey]);

    // Delete data with offline support
    const deleteData = useCallback(async (
      collection: string,
      id: string
    ): Promise<void> => {
      if (isOnline) {
        try {
          const response = await fetch(`${apiBasePath}/${collection}/${id}`, {
            method: 'DELETE',
          });

          if (!response.ok) {
            throw new Error('Failed to delete on server');
          }

          return;
        } catch (error) {
          console.warn(`[${moduleKey}] Server delete failed, saving offline:`, error);
        }
      }

      // Save offline
      await saveOfflineChange(collection, { id }, 'delete', moduleKey);
      await addToSyncQueue({
        action: 'delete',
        endpoint: `${apiBasePath}/${collection}/${id}`,
        data: { id },
        maxRetries: 3,
        moduleKey,
      });

      setPendingChanges(prev => prev + 1);
    }, [isOnline, apiBasePath, moduleKey]);

    // Check for conflicts
    const checkForConflict = useCallback(<T extends { updatedAt?: number | string }>(
      localData: T,
      serverData: T,
      localTimestamp: number
    ): boolean => {
      return detectConflict(localData, serverData, localTimestamp);
    }, []);

    // Report a conflict
    const reportConflict = useCallback(async <T,>(
      entityId: string,
      entityType: string,
      collection: string,
      localVersion: T,
      serverVersion: T,
      localTimestamp: number,
      serverTimestamp: number
    ): Promise<string> => {
      const conflictId = await storeConflict(
        entityId,
        entityType,
        collection,
        localVersion,
        serverVersion,
        localTimestamp,
        serverTimestamp
      );

      toast({
        title: 'Sync Conflict Detected',
        description: 'Data was modified both locally and on the server. Please resolve the conflict.',
        variant: 'destructive',
      });

      return conflictId;
    }, []);

    // Auto-save timer
    useEffect(() => {
      if (autoSaveInterval > 0) {
        const interval = setInterval(() => {
          // Trigger periodic cache save
          console.log(`[${moduleKey}] Auto-save triggered`);
        }, autoSaveInterval);

        return () => clearInterval(interval);
      }
    }, [autoSaveInterval]);

    // Reset pending changes when sync completes
    useEffect(() => {
      if (!syncStatus.isSyncing && syncStatus.syncedCount > 0) {
        setPendingChanges(0);
      }
    }, [syncStatus.isSyncing, syncStatus.syncedCount]);

    const offlineProps: OfflineModuleProps = {
      isOnline,
      isSyncing: syncStatus.isSyncing,
      pendingChanges,
      saveData,
      updateData,
      deleteData,
      cacheData: cacheModuleData,
      getCachedData: getModuleData,
      triggerSync: forceSync,
      checkForConflict,
      reportConflict,
    };

    return (
      <>
        {showOfflineIndicator && !isOnline && (
          <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400 text-sm">
              <div className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse" />
              <span>You're offline. Changes will sync when connected.</span>
              {pendingChanges > 0 && (
                <span className="ml-auto font-medium">
                  {pendingChanges} pending change(s)
                </span>
              )}
            </div>
          </div>
        )}
        <WrappedComponent {...props} {...offlineProps} />
      </>
    );
  };
}

/**
 * Hook for using offline features in functional components
 * Alternative to HOC pattern
 */
export function useOfflineModule(moduleKey: string, config?: OfflineModuleConfig) {
  const apiBasePath = config?.apiBasePath || `/api/${moduleKey}`;
  
  const {
    isOnline,
    syncStatus,
    cacheData: cacheModuleData,
    getData: getModuleData,
    forceSync,
  } = useModuleOffline(moduleKey, {
    onOffline: config?.onOffline,
    onOnline: config?.onOnline,
    onSync: config?.onSync,
  });

  const [pendingChanges, setPendingChanges] = useState(0);

  const saveData = useCallback(async <T,>(
    collection: string,
    data: T,
    id?: string
  ): Promise<string> => {
    const entityId = id || `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const dataWithMeta = {
      ...data,
      id: entityId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    if (isOnline) {
      try {
        const response = await fetch(`${apiBasePath}/${collection}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataWithMeta),
        });

        if (response.ok) return entityId;
      } catch (error) {
        console.warn(`[${moduleKey}] Server save failed, saving offline`);
      }
    }

    await saveOfflineChange(collection, dataWithMeta, 'create', moduleKey);
    await addToSyncQueue({
      action: 'create',
      endpoint: `${apiBasePath}/${collection}`,
      data: dataWithMeta,
      maxRetries: 3,
      moduleKey,
    });

    setPendingChanges(prev => prev + 1);
    return entityId;
  }, [isOnline, apiBasePath, moduleKey]);

  const updateData = useCallback(async <T,>(
    collection: string,
    id: string,
    data: T
  ): Promise<void> => {
    const dataWithMeta = { ...data, id, updatedAt: Date.now() };

    if (isOnline) {
      try {
        const response = await fetch(`${apiBasePath}/${collection}/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataWithMeta),
        });

        if (response.ok) return;
      } catch (error) {
        console.warn(`[${moduleKey}] Server update failed, saving offline`);
      }
    }

    await saveOfflineChange(collection, dataWithMeta, 'update', moduleKey);
    await addToSyncQueue({
      action: 'update',
      endpoint: `${apiBasePath}/${collection}/${id}`,
      data: dataWithMeta,
      maxRetries: 3,
      moduleKey,
    });

    setPendingChanges(prev => prev + 1);
  }, [isOnline, apiBasePath, moduleKey]);

  const deleteData = useCallback(async (
    collection: string,
    id: string
  ): Promise<void> => {
    if (isOnline) {
      try {
        const response = await fetch(`${apiBasePath}/${collection}/${id}`, {
          method: 'DELETE',
        });

        if (response.ok) return;
      } catch (error) {
        console.warn(`[${moduleKey}] Server delete failed, saving offline`);
      }
    }

    await saveOfflineChange(collection, { id }, 'delete', moduleKey);
    await addToSyncQueue({
      action: 'delete',
      endpoint: `${apiBasePath}/${collection}/${id}`,
      data: { id },
      maxRetries: 3,
      moduleKey,
    });

    setPendingChanges(prev => prev + 1);
  }, [isOnline, apiBasePath, moduleKey]);

  // Reset pending changes when sync completes
  useEffect(() => {
    if (!syncStatus.isSyncing && syncStatus.syncedCount > 0) {
      setPendingChanges(0);
    }
  }, [syncStatus.isSyncing, syncStatus.syncedCount]);

  return {
    isOnline,
    isSyncing: syncStatus.isSyncing,
    pendingChanges,
    saveData,
    updateData,
    deleteData,
    cacheData: cacheModuleData,
    getCachedData: getModuleData,
    triggerSync: forceSync,
    checkForConflict: detectConflict,
    reportConflict: storeConflict,
  };
}
