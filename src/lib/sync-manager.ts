/**
 * Sync Manager
 * Handles automatic synchronization of offline data when connectivity is restored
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
} from './offline-storage';

type SyncCallback = (status: SyncStatus) => void;

export interface SyncStatus {
  isSyncing: boolean;
  pendingCount: number;
  lastSyncTime: number | null;
  lastError: string | null;
  syncedCount: number;
  failedCount: number;
}

class SyncManager {
  private status: SyncStatus = {
    isSyncing: false,
    pendingCount: 0,
    lastSyncTime: null,
    lastError: null,
    syncedCount: 0,
    failedCount: 0,
  };

  private listeners: Set<SyncCallback> = new Set();
  private syncInterval: NodeJS.Timeout | null = null;
  private isInitialized = false;

  constructor() {
    this.init();
  }

  private async init(): Promise<void> {
    if (this.isInitialized) return;
    this.isInitialized = true;

    // Listen for network changes
    onNetworkChange(async (online) => {
      if (online) {
        console.log('[SyncManager] Network restored, starting sync...');
        await this.syncAll();
      } else {
        console.log('[SyncManager] Network lost, pausing sync...');
        this.stopPeriodicSync();
      }
    });

    // Initial sync if online
    if (isOnline()) {
      await this.updatePendingCount();
      this.startPeriodicSync();
    }
  }

  subscribe(callback: SyncCallback): () => void {
    this.listeners.add(callback);
    callback(this.status);
    return () => this.listeners.delete(callback);
  }

  private notifyListeners(): void {
    this.listeners.forEach((callback) => callback(this.status));
  }

  private updateStatus(updates: Partial<SyncStatus>): void {
    this.status = { ...this.status, ...updates };
    this.notifyListeners();
  }

  private async updatePendingCount(): Promise<void> {
    const queue = await getSyncQueue();
    const changes = await getUnsyncedChanges();
    this.updateStatus({ pendingCount: queue.length + changes.length });
  }

  async syncAll(): Promise<void> {
    if (this.status.isSyncing || !isOnline()) return;

    this.updateStatus({ isSyncing: true, lastError: null });

    try {
      // Sync queue items
      await this.processSyncQueue();

      // Sync offline changes
      await this.processOfflineChanges();

      this.updateStatus({
        isSyncing: false,
        lastSyncTime: Date.now(),
      });

      await this.updatePendingCount();

      // Restart periodic sync
      this.startPeriodicSync();
    } catch (error) {
      console.error('[SyncManager] Sync failed:', error);
      this.updateStatus({
        isSyncing: false,
        lastError: error instanceof Error ? error.message : 'Sync failed',
      });
    }
  }

  private async processSyncQueue(): Promise<void> {
    const queue = await getSyncQueue();

    for (const item of queue) {
      if (!isOnline()) break;

      try {
        // Attempt to sync the item
        const response = await fetch(item.endpoint, {
          method: item.action === 'delete' ? 'DELETE' : item.action === 'create' ? 'POST' : 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(item.data),
        });

        if (response.ok) {
          await removeFromSyncQueue(item.id);
          this.updateStatus({ syncedCount: this.status.syncedCount + 1 });
        } else if (item.retryCount < item.maxRetries) {
          await updateSyncQueueItem({
            ...item,
            retryCount: item.retryCount + 1,
          });
        } else {
          // Max retries reached, remove from queue
          await removeFromSyncQueue(item.id);
          this.updateStatus({ failedCount: this.status.failedCount + 1 });
          console.error(`[SyncManager] Failed to sync item after ${item.maxRetries} retries:`, item);
        }
      } catch (error) {
        console.error('[SyncManager] Error syncing queue item:', error);
        if (item.retryCount < item.maxRetries) {
          await updateSyncQueueItem({
            ...item,
            retryCount: item.retryCount + 1,
          });
        }
      }
    }
  }

  private async processOfflineChanges(): Promise<void> {
    const changes = await getUnsyncedChanges();

    for (const change of changes) {
      if (!isOnline()) break;

      try {
        // Here you would implement the actual sync logic
        // For now, we'll mark as synced after a simulated delay
        // In a real app, you'd call your API here

        console.log('[SyncManager] Processing offline change:', change);

        // Simulated API call - replace with actual implementation
        // await fetch(`/api/${change.collection}`, {
        //   method: change.action === 'delete' ? 'DELETE' : change.action === 'create' ? 'POST' : 'PUT',
        //   body: JSON.stringify(change.data),
        // });

        await markChangeSynced(change.id);
        await deleteOfflineChange(change.id);
        this.updateStatus({ syncedCount: this.status.syncedCount + 1 });
      } catch (error) {
        console.error('[SyncManager] Error processing offline change:', error);
      }
    }
  }

  startPeriodicSync(intervalMs: number = 30000): void {
    this.stopPeriodicSync();

    if (isOnline()) {
      this.syncInterval = setInterval(async () => {
        if (isOnline() && !this.status.isSyncing) {
          await this.updatePendingCount();
          if (this.status.pendingCount > 0) {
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

  async forcSync(): Promise<void> {
    await this.syncAll();
  }

  getStatus(): SyncStatus {
    return { ...this.status };
  }
}

// Singleton instance
export const syncManager = new SyncManager();
