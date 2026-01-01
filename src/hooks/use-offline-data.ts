/**
 * Enhanced Offline Data Hooks
 * Provides offline-first data operations with automatic sync
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  cacheData,
  getCachedData,
  saveOfflineChange,
  saveModuleState,
  getModuleState,
  isOnline,
  onNetworkChange,
} from '@/lib/offline-storage';
import { syncManager, SyncStatus } from '@/lib/sync-manager';

export interface UseOfflineDataOptions {
  cacheKey: string;
  ttlMs?: number;
  onSyncComplete?: () => void;
  moduleKey?: string;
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
  const { cacheKey, ttlMs = 3600000, onSyncComplete, moduleKey } = options;

  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [online, setOnline] = useState(isOnline());
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(syncManager.getStatus());
  const fetchFnRef = useRef(fetchFn);
  
  // Keep fetchFn ref updated
  useEffect(() => {
    fetchFnRef.current = fetchFn;
  }, [fetchFn]);

  // Subscribe to network changes
  useEffect(() => {
    const unsubscribe = onNetworkChange((isOnline) => {
      setOnline(isOnline);
      if (isOnline) {
        loadData();
      }
    });

    return unsubscribe;
  }, [cacheKey]);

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
          const freshData = await fetchFnRef.current();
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
  }, [cacheKey, ttlMs]);

  const saveData = useCallback(async (newData: T): Promise<void> => {
    setData(newData);
    await cacheData(cacheKey, newData, ttlMs);

    if (!isOnline()) {
      await saveOfflineChange(cacheKey, newData, 'create', moduleKey);
    }
  }, [cacheKey, ttlMs, moduleKey]);

  const updateData = useCallback(async (updates: Partial<T>): Promise<void> => {
    const updatedData = { ...data, ...updates } as T;
    setData(updatedData);
    await cacheData(cacheKey, updatedData, ttlMs);

    if (!isOnline()) {
      await saveOfflineChange(cacheKey, updatedData, 'update', moduleKey);
    }
  }, [data, cacheKey, ttlMs, moduleKey]);

  const deleteData = useCallback(async (): Promise<void> => {
    if (!isOnline()) {
      await saveOfflineChange(cacheKey, data, 'delete', moduleKey);
    }
    setData(null);
  }, [cacheKey, data, moduleKey]);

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

// Hook for persisting module state across sessions
export function usePersistedState<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void, boolean] {
  const [state, setState] = useState<T>(initialValue);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load persisted state on mount
  useEffect(() => {
    const loadState = async () => {
      try {
        const stored = await getModuleState<T>(key);
        if (stored !== null) {
          setState(stored);
        }
      } catch (error) {
        console.error('Failed to load persisted state:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadState();
  }, [key]);

  // Save state when it changes
  const setPersistedState = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const newValue = typeof value === 'function' 
          ? (value as (prev: T) => T)(prev) 
          : value;
        
        // Save to IndexedDB (async, don't await)
        saveModuleState(key, newValue).catch(console.error);
        
        return newValue;
      });
    },
    [key]
  );

  return [state, setPersistedState, isLoaded];
}

// Hook for offline-aware form submission
export function useOfflineForm<T>(options: {
  endpoint: string;
  moduleKey: string;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}) {
  const { endpoint, moduleKey, onSuccess, onError } = options;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const online = useOnlineStatus();

  const submit = useCallback(async (data: T): Promise<void> => {
    setIsSubmitting(true);

    try {
      if (online) {
        // Online: submit directly
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });

        if (!response.ok) {
          throw new Error('Submission failed');
        }

        const result = await response.json();
        onSuccess?.(result);
      } else {
        // Offline: queue for later
        await saveOfflineChange(endpoint, data, 'create', moduleKey);
        setIsPending(true);
        onSuccess?.(data);
      }
    } catch (error) {
      onError?.(error instanceof Error ? error : new Error('Unknown error'));
    } finally {
      setIsSubmitting(false);
    }
  }, [endpoint, moduleKey, online, onSuccess, onError]);

  return {
    submit,
    isSubmitting,
    isPending,
    isOnline: online,
  };
}

// Hook for offline-aware list operations
export function useOfflineList<T extends { id: string }>(options: {
  cacheKey: string;
  fetchFn: () => Promise<T[]>;
  moduleKey: string;
}) {
  const { cacheKey, fetchFn, moduleKey } = options;
  const { data, isLoading, isOnline, error, refreshData, saveData } = useOfflineData<T[]>(
    fetchFn,
    { cacheKey, moduleKey, ttlMs: 24 * 60 * 60 * 1000 }
  );

  const addItem = useCallback(async (item: T) => {
    const currentList = data || [];
    const newList = [...currentList, item];
    await saveData(newList);
    
    if (!isOnline) {
      await saveOfflineChange(`${cacheKey}:add`, item, 'create', moduleKey);
    }
  }, [data, saveData, cacheKey, moduleKey, isOnline]);

  const updateItem = useCallback(async (id: string, updates: Partial<T>) => {
    const currentList = data || [];
    const newList = currentList.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    await saveData(newList);
    
    if (!isOnline) {
      await saveOfflineChange(`${cacheKey}:update`, { id, ...updates }, 'update', moduleKey);
    }
  }, [data, saveData, cacheKey, moduleKey, isOnline]);

  const deleteItem = useCallback(async (id: string) => {
    const currentList = data || [];
    const newList = currentList.filter((item) => item.id !== id);
    await saveData(newList);
    
    if (!isOnline) {
      await saveOfflineChange(`${cacheKey}:delete`, { id }, 'delete', moduleKey);
    }
  }, [data, saveData, cacheKey, moduleKey, isOnline]);

  return {
    items: data || [],
    isLoading,
    isOnline,
    error,
    refreshData,
    addItem,
    updateItem,
    deleteItem,
  };
}
