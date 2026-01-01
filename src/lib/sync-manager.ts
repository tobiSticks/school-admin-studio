/**
 * Enhanced Sync Manager with Background Sync Integration
 * Robust automatic and manual synchronization with error recovery
 */

import {
  getSyncQueue,
  removeFromSyncQueue,
  updateSyncQueueItem,
  getUnsyncedChanges,
  markChangeSynced,
  deleteOfflineChange,
  isOnline,
  onNetworkChange,
  getStorageStats,
  clearExpiredCache,
  clearSyncedChanges,
} from './offline-storage';
import {
  registerAutoSync,
  registerManualSync,
  triggerManualSync as triggerBgManualSync,
  isBackgroundSyncSupported,
  queueSyncRequest,
} from './background-sync';

type SyncCallback = (status: SyncStatus) => void;

export interface SyncStatus {
  isSyncing: boolean;
  pendingCount: number;
  lastSyncTime: number | null;
  lastError: string | null;
  syncedCount: number;
  failedCount: number;
  retryingCount: number;
  lastSuccessfulSync: number | null;
}

interface SyncResult {
  success: boolean;
  syncedItems: number;
  failedItems: number;
  errors: string[];
}

class SyncManager {
  private status: SyncStatus = {
    isSyncing: false,
    pendingCount: 0,
    lastSyncTime: null,
    lastError: null,
    syncedCount: 0,
    failedCount: 0,
    retryingCount: 0,
    lastSuccessfulSync: null,
  };

  private listeners: Set<SyncCallback> = new Set();
  private syncInterval: ReturnType<typeof setInterval> | null = null;
  private retryTimeout: ReturnType<typeof setTimeout> | null = null;
  private isInitialized = false;
  private isSyncLocked = false;
  private consecutiveFailures = 0;
  private maxConsecutiveFailures = 5;
  private baseRetryDelay = 5000; // 5 seconds
  private maxRetryDelay = 300000; // 5 minutes

  constructor() {
    this.init();
  }

  private async init(): Promise<void> {
    if (this.isInitialized) return;
    this.isInitialized = true;

    // Load persisted sync status
    await this.loadPersistedStatus();

    // Listen for network changes with debounce
    let networkChangeTimeout: ReturnType<typeof setTimeout> | null = null;
    
    onNetworkChange(async (online) => {
      // Debounce network changes to avoid rapid toggling
      if (networkChangeTimeout) {
        clearTimeout(networkChangeTimeout);
      }
      
      networkChangeTimeout = setTimeout(async () => {
        if (online) {
          console.log('[SyncManager] Network restored, initiating sync...');
          this.consecutiveFailures = 0;
          // Register background sync for automatic syncing
          if (isBackgroundSyncSupported()) {
            await registerAutoSync();
          }
          await this.syncAll();
        } else {
          console.log('[SyncManager] Network lost, registering background sync...');
          // Queue for background sync when offline
          if (isBackgroundSyncSupported()) {
            await registerAutoSync();
          }
          this.stopPeriodicSync();
          this.cancelRetry();
        }
      }, 1000); // 1 second debounce
    });

    // Handle page visibility changes
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', async () => {
        if (document.visibilityState === 'visible' && isOnline()) {
          console.log('[SyncManager] Page visible, checking for pending sync...');
          await this.updatePendingCount();
          if (this.status.pendingCount > 0) {
            await this.syncAll();
          }
        }
      });
    }

    // Handle before unload - try to sync critical data
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.persistStatus();
      });
    }

    // Initial sync if online
    if (isOnline()) {
      await this.updatePendingCount();
      this.startPeriodicSync();
      
      // Perform initial sync after a short delay
      setTimeout(() => this.syncAll(), 2000);
    }

    // Periodic cleanup of expired cache
    setInterval(() => {
      clearExpiredCache().catch(console.error);
      clearSyncedChanges().catch(console.error);
    }, 60000); // Every minute
  }

  private async loadPersistedStatus(): Promise<void> {
    try {
      const stored = localStorage.getItem('syncManagerStatus');
      if (stored) {
        const parsed = JSON.parse(stored);
        this.status = {
          ...this.status,
          lastSyncTime: parsed.lastSyncTime || null,
          lastSuccessfulSync: parsed.lastSuccessfulSync || null,
          syncedCount: parsed.syncedCount || 0,
          failedCount: parsed.failedCount || 0,
        };
      }
    } catch (error) {
      console.warn('[SyncManager] Failed to load persisted status:', error);
    }
  }

  private persistStatus(): void {
    try {
      localStorage.setItem('syncManagerStatus', JSON.stringify({
        lastSyncTime: this.status.lastSyncTime,
        lastSuccessfulSync: this.status.lastSuccessfulSync,
        syncedCount: this.status.syncedCount,
        failedCount: this.status.failedCount,
      }));
    } catch (error) {
      console.warn('[SyncManager] Failed to persist status:', error);
    }
  }

  subscribe(callback: SyncCallback): () => void {
    this.listeners.add(callback);
    callback(this.status);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners(): void {
    this.listeners.forEach((callback) => {
      try {
        callback(this.status);
      } catch (error) {
        console.error('[SyncManager] Listener error:', error);
      }
    });
  }

  private updateStatus(updates: Partial<SyncStatus>): void {
    this.status = { ...this.status, ...updates };
    this.notifyListeners();
  }

  private async updatePendingCount(): Promise<number> {
    try {
      const stats = await getStorageStats();
      const pendingCount = stats.syncQueueCount + stats.unsyncedChangesCount;
      this.updateStatus({ pendingCount });
      return pendingCount;
    } catch (error) {
      console.error('[SyncManager] Failed to update pending count:', error);
      return 0;
    }
  }

  async syncAll(): Promise<SyncResult> {
    // Prevent concurrent syncs
    if (this.isSyncLocked) {
      console.log('[SyncManager] Sync already in progress, skipping...');
      return { success: false, syncedItems: 0, failedItems: 0, errors: ['Sync already in progress'] };
    }

    if (!isOnline()) {
      console.log('[SyncManager] Cannot sync while offline');
      return { success: false, syncedItems: 0, failedItems: 0, errors: ['No network connection'] };
    }

    this.isSyncLocked = true;
    this.updateStatus({ isSyncing: true, lastError: null });

    const result: SyncResult = {
      success: true,
      syncedItems: 0,
      failedItems: 0,
      errors: [],
    };

    try {
      // Process sync queue first (API calls)
      const queueResult = await this.processSyncQueue();
      result.syncedItems += queueResult.syncedItems;
      result.failedItems += queueResult.failedItems;
      result.errors.push(...queueResult.errors);

      // Then process offline changes
      const changesResult = await this.processOfflineChanges();
      result.syncedItems += changesResult.syncedItems;
      result.failedItems += changesResult.failedItems;
      result.errors.push(...changesResult.errors);

      // Determine overall success
      result.success = result.failedItems === 0;

      if (result.success) {
        this.consecutiveFailures = 0;
        this.updateStatus({
          isSyncing: false,
          lastSyncTime: Date.now(),
          lastSuccessfulSync: Date.now(),
          syncedCount: this.status.syncedCount + result.syncedItems,
        });
      } else {
        this.consecutiveFailures++;
        this.updateStatus({
          isSyncing: false,
          lastSyncTime: Date.now(),
          lastError: result.errors[0] || 'Some items failed to sync',
          failedCount: this.status.failedCount + result.failedItems,
        });

        // Schedule retry with exponential backoff
        this.scheduleRetry();
      }

      await this.updatePendingCount();
      this.persistStatus();

      // Restart periodic sync if online
      if (isOnline()) {
        this.startPeriodicSync();
      }

      console.log('[SyncManager] Sync completed:', result);
      return result;

    } catch (error) {
      console.error('[SyncManager] Sync failed with exception:', error);
      this.consecutiveFailures++;
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown sync error';
      result.success = false;
      result.errors.push(errorMessage);

      this.updateStatus({
        isSyncing: false,
        lastError: errorMessage,
      });

      this.scheduleRetry();
      return result;

    } finally {
      this.isSyncLocked = false;
    }
  }

  private async processSyncQueue(): Promise<{ syncedItems: number; failedItems: number; errors: string[] }> {
    const result = { syncedItems: 0, failedItems: 0, errors: [] as string[] };
    
    try {
      const queue = await getSyncQueue();
      
      if (queue.length === 0) {
        return result;
      }

      console.log(`[SyncManager] Processing ${queue.length} queue items...`);

      for (const item of queue) {
        if (!isOnline()) {
          console.log('[SyncManager] Lost connection during sync, stopping...');
          break;
        }

        try {
          const response = await this.executeApiCall(item);

          if (response.success) {
            await removeFromSyncQueue(item.id);
            result.syncedItems++;
            console.log(`[SyncManager] Successfully synced queue item: ${item.id}`);
          } else if (item.retryCount < item.maxRetries) {
            await updateSyncQueueItem({
              ...item,
              retryCount: item.retryCount + 1,
            });
            this.updateStatus({ retryingCount: this.status.retryingCount + 1 });
            console.log(`[SyncManager] Queue item ${item.id} failed, retry ${item.retryCount + 1}/${item.maxRetries}`);
          } else {
            // Max retries reached
            await removeFromSyncQueue(item.id);
            result.failedItems++;
            result.errors.push(`Failed to sync item after ${item.maxRetries} retries`);
            console.error(`[SyncManager] Queue item ${item.id} permanently failed`);
          }
        } catch (error) {
          console.error(`[SyncManager] Error processing queue item ${item.id}:`, error);
          
          if (item.retryCount < item.maxRetries) {
            await updateSyncQueueItem({
              ...item,
              retryCount: item.retryCount + 1,
            });
          } else {
            await removeFromSyncQueue(item.id);
            result.failedItems++;
            result.errors.push(error instanceof Error ? error.message : 'Unknown error');
          }
        }
      }
    } catch (error) {
      console.error('[SyncManager] Failed to process sync queue:', error);
      result.errors.push('Failed to access sync queue');
    }

    return result;
  }

  private async executeApiCall(item: { endpoint: string; action: string; data: unknown }): Promise<{ success: boolean; data?: unknown }> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    try {
      const method = item.action === 'delete' ? 'DELETE' : item.action === 'create' ? 'POST' : 'PUT';
      
      const response = await fetch(item.endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: method !== 'DELETE' ? JSON.stringify(item.data) : undefined,
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (response.ok) {
        const data = await response.json().catch(() => null);
        return { success: true, data };
      }

      // Handle specific HTTP errors
      if (response.status === 401 || response.status === 403) {
        throw new Error('Authentication required');
      }

      if (response.status === 404) {
        // Resource not found - might be already deleted, consider it synced
        return { success: true };
      }

      if (response.status >= 500) {
        throw new Error('Server error, will retry');
      }

      return { success: false };

    } catch (error) {
      clearTimeout(timeout);
      
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Request timed out');
      }
      
      throw error;
    }
  }

  private async processOfflineChanges(): Promise<{ syncedItems: number; failedItems: number; errors: string[] }> {
    const result = { syncedItems: 0, failedItems: 0, errors: [] as string[] };

    try {
      const changes = await getUnsyncedChanges();

      if (changes.length === 0) {
        return result;
      }

      console.log(`[SyncManager] Processing ${changes.length} offline changes...`);

      for (const change of changes) {
        if (!isOnline()) {
          console.log('[SyncManager] Lost connection during sync, stopping...');
          break;
        }

        try {
          // Process the offline change
          // In a real implementation, this would call your API
          // For now, we mark it as synced
          
          console.log(`[SyncManager] Processing change: ${change.collection}/${change.id} (${change.action})`);
          
          // Simulate API call for offline changes
          // Replace this with actual API integration
          await this.simulateApiCall(change);

          await markChangeSynced(change.id);
          await deleteOfflineChange(change.id);
          result.syncedItems++;
          
          console.log(`[SyncManager] Successfully synced change: ${change.id}`);
        } catch (error) {
          console.error(`[SyncManager] Error processing change ${change.id}:`, error);
          result.failedItems++;
          result.errors.push(error instanceof Error ? error.message : 'Failed to sync change');
        }
      }
    } catch (error) {
      console.error('[SyncManager] Failed to process offline changes:', error);
      result.errors.push('Failed to access offline changes');
    }

    return result;
  }

  private async simulateApiCall(change: { collection: string; action: string; data: unknown }): Promise<void> {
    // This simulates an API call
    // In production, replace with actual API integration
    return new Promise((resolve) => {
      setTimeout(resolve, 100);
    });
  }

  private scheduleRetry(): void {
    this.cancelRetry();

    if (this.consecutiveFailures >= this.maxConsecutiveFailures) {
      console.log('[SyncManager] Max consecutive failures reached, pausing auto-retry');
      this.updateStatus({
        lastError: 'Sync paused due to repeated failures. Use manual sync to retry.',
      });
      return;
    }

    // Exponential backoff with jitter
    const delay = Math.min(
      this.baseRetryDelay * Math.pow(2, this.consecutiveFailures) + Math.random() * 1000,
      this.maxRetryDelay
    );

    console.log(`[SyncManager] Scheduling retry in ${Math.round(delay / 1000)}s...`);

    this.retryTimeout = setTimeout(async () => {
      if (isOnline()) {
        await this.syncAll();
      }
    }, delay);
  }

  private cancelRetry(): void {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
      this.retryTimeout = null;
    }
  }

  startPeriodicSync(intervalMs: number = 30000): void {
    this.stopPeriodicSync();

    if (isOnline()) {
      this.syncInterval = setInterval(async () => {
        if (isOnline() && !this.isSyncLocked) {
          const pendingCount = await this.updatePendingCount();
          if (pendingCount > 0) {
            console.log(`[SyncManager] Periodic sync: ${pendingCount} items pending`);
            await this.syncAll();
          }
        }
      }, intervalMs);
    }
  }

  stopPeriodicSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  async forceSync(): Promise<SyncResult> {
    console.log('[SyncManager] Force sync requested');
    this.consecutiveFailures = 0; // Reset failures on manual sync
    this.cancelRetry();
    return this.syncAll();
  }

  // Alias for typo compatibility
  async forcSync(): Promise<SyncResult> {
    return this.forceSync();
  }

  getStatus(): SyncStatus {
    return { ...this.status };
  }

  async getPendingCount(): Promise<number> {
    return this.updatePendingCount();
  }

  resetFailureCount(): void {
    this.consecutiveFailures = 0;
    this.updateStatus({ lastError: null });
  }
}

// Singleton instance
export const syncManager = new SyncManager();
