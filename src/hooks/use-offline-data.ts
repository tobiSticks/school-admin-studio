/**
 * Custom hook for offline data management
 * Provides offline-first data operations with automatic sync
 */

import { useState, useEffect, useCallback } from 'react';
import {
  cacheData,
  getCachedData,
  saveOfflineChange,
  isOnline,
  onNetworkChange,
} from '@/lib/offline-storage';
import { syncManager, SyncStatus } from '@/lib/sync-manager';

export interface UseOfflineDataOptions {
  cacheKey: string;
  ttlMs?: number;
  onSyncComplete?: () => void;
}

export interface UseOfflineDataResult<T> {
  data: T | null;
  isLoading: boolean;
  isOnline: boolean;
  isSyncing: boolean;
  error: string | null;
  saveData: (newData: T) => Promise<void>;
  updateData: (updates: Partial<T>) => Promise<void>;
  deleteData: () => Promise<void>;
  refreshData: () => Promise<void>;
  syncStatus: SyncStatus;
}

export function useOfflineData<T>(
  fetchFn: () => Promise<T>,
  options: UseOfflineDataOptions
): UseOfflineDataResult<T> {
  const { cacheKey, ttlMs = 3600000, onSyncComplete } = options;

  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [online, setOnline] = useState(isOnline());
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(syncManager.getStatus());

  // Subscribe to network changes
  useEffect(() => {
    const unsubscribe = onNetworkChange((isOnline) => {
      setOnline(isOnline);
      if (isOnline) {
        refreshData();
      }
    });

    return unsubscribe;
  }, []);

  // Subscribe to sync status
  useEffect(() => {
    const unsubscribe = syncManager.subscribe((status) => {
      setSyncStatus(status);
      if (!status.isSyncing && onSyncComplete) {
        onSyncComplete();
      }
    });

    return unsubscribe;
  }, [onSyncComplete]);

  // Initial data fetch
  useEffect(() => {
    loadData();
  }, [cacheKey]);

  const loadData = async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      // First, try to get cached data
      const cached = await getCachedData<T>(cacheKey);

      if (cached) {
        setData(cached);
        setIsLoading(false);
      }

      // If online, fetch fresh data
      if (isOnline()) {
        try {
          const freshData = await fetchFn();
          setData(freshData);
          await cacheData(cacheKey, freshData, ttlMs);
        } catch (fetchError) {
          // If we have cached data, use it; otherwise show error
          if (!cached) {
            setError(fetchError instanceof Error ? fetchError.message : 'Failed to fetch data');
          }
        }
      } else if (!cached) {
        setError('No cached data available offline');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = useCallback(async (): Promise<void> => {
    await loadData();
  }, [cacheKey, fetchFn, ttlMs]);

  const saveData = useCallback(async (newData: T): Promise<void> => {
    setData(newData);
    await cacheData(cacheKey, newData, ttlMs);

    if (!isOnline()) {
      await saveOfflineChange(cacheKey, newData, 'create');
    }
  }, [cacheKey, ttlMs]);

  const updateData = useCallback(async (updates: Partial<T>): Promise<void> => {
    const updatedData = { ...data, ...updates } as T;
    setData(updatedData);
    await cacheData(cacheKey, updatedData, ttlMs);

    if (!isOnline()) {
      await saveOfflineChange(cacheKey, updatedData, 'update');
    }
  }, [data, cacheKey, ttlMs]);

  const deleteData = useCallback(async (): Promise<void> => {
    if (!isOnline()) {
      await saveOfflineChange(cacheKey, data, 'delete');
    }
    setData(null);
  }, [cacheKey, data]);

  return {
    data,
    isLoading,
    isOnline: online,
    isSyncing: syncStatus.isSyncing,
    error,
    saveData,
    updateData,
    deleteData,
    refreshData,
    syncStatus,
  };
}

// Simple hook for just checking online status
export function useOnlineStatus(): boolean {
  const [online, setOnline] = useState(isOnline());

  useEffect(() => {
    const unsubscribe = onNetworkChange(setOnline);
    return unsubscribe;
  }, []);

  return online;
}

// Hook for sync status
export function useSyncStatus(): SyncStatus {
  const [status, setStatus] = useState<SyncStatus>(syncManager.getStatus());

  useEffect(() => {
    const unsubscribe = syncManager.subscribe(setStatus);
    return unsubscribe;
  }, []);

  return status;
}
