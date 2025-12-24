/**
 * Offline Storage Manager using IndexedDB
 * Handles local data persistence and sync queue management
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';

interface SyncQueueItem {
  id: string;
  timestamp: number;
  action: 'create' | 'update' | 'delete';
  endpoint: string;
  data: unknown;
  retryCount: number;
  maxRetries: number;
}

interface CachedData {
  key: string;
  data: unknown;
  timestamp: number;
  expiresAt: number;
}

interface OfflineDB extends DBSchema {
  syncQueue: {
    key: string;
    value: SyncQueueItem;
    indexes: { 'by-timestamp': number };
  };
  cachedData: {
    key: string;
    value: CachedData;
    indexes: { 'by-expires': number };
  };
  offlineChanges: {
    key: string;
    value: {
      id: string;
      collection: string;
      data: unknown;
      action: 'create' | 'update' | 'delete';
      timestamp: number;
      synced: boolean;
    };
    indexes: { 'by-collection': string; 'by-synced': number };
  };
}

const DB_NAME = 'isos-offline-db';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<OfflineDB> | null = null;

export async function getDB(): Promise<IDBPDatabase<OfflineDB>> {
  if (dbInstance) return dbInstance;

  dbInstance = await openDB<OfflineDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Sync Queue Store
      if (!db.objectStoreNames.contains('syncQueue')) {
        const syncStore = db.createObjectStore('syncQueue', { keyPath: 'id' });
        syncStore.createIndex('by-timestamp', 'timestamp');
      }

      // Cached Data Store
      if (!db.objectStoreNames.contains('cachedData')) {
        const cacheStore = db.createObjectStore('cachedData', { keyPath: 'key' });
        cacheStore.createIndex('by-expires', 'expiresAt');
      }

      // Offline Changes Store
      if (!db.objectStoreNames.contains('offlineChanges')) {
        const changesStore = db.createObjectStore('offlineChanges', { keyPath: 'id' });
        changesStore.createIndex('by-collection', 'collection');
        changesStore.createIndex('by-synced', 'synced');
      }
    },
  });

  return dbInstance;
}

// Generate unique ID
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// ========== Sync Queue Operations ==========

export async function addToSyncQueue(item: Omit<SyncQueueItem, 'id' | 'timestamp' | 'retryCount'>): Promise<void> {
  const db = await getDB();
  const queueItem: SyncQueueItem = {
    ...item,
    id: generateId(),
    timestamp: Date.now(),
    retryCount: 0,
    maxRetries: item.maxRetries || 3,
  };
  await db.put('syncQueue', queueItem);
}

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  const db = await getDB();
  return db.getAllFromIndex('syncQueue', 'by-timestamp');
}

export async function removeFromSyncQueue(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('syncQueue', id);
}

export async function updateSyncQueueItem(item: SyncQueueItem): Promise<void> {
  const db = await getDB();
  await db.put('syncQueue', item);
}

export async function clearSyncQueue(): Promise<void> {
  const db = await getDB();
  await db.clear('syncQueue');
}

// ========== Cache Operations ==========

export async function cacheData(key: string, data: unknown, ttlMs: number = 3600000): Promise<void> {
  const db = await getDB();
  const cachedItem: CachedData = {
    key,
    data,
    timestamp: Date.now(),
    expiresAt: Date.now() + ttlMs,
  };
  await db.put('cachedData', cachedItem);
}

export async function getCachedData<T>(key: string): Promise<T | null> {
  const db = await getDB();
  const cached = await db.get('cachedData', key);
  
  if (!cached) return null;
  
  // Check if expired
  if (cached.expiresAt < Date.now()) {
    await db.delete('cachedData', key);
    return null;
  }
  
  return cached.data as T;
}

export async function removeCachedData(key: string): Promise<void> {
  const db = await getDB();
  await db.delete('cachedData', key);
}

export async function clearExpiredCache(): Promise<void> {
  const db = await getDB();
  const now = Date.now();
  const tx = db.transaction('cachedData', 'readwrite');
  const index = tx.store.index('by-expires');
  
  let cursor = await index.openCursor(IDBKeyRange.upperBound(now));
  
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
  }
  
  await tx.done;
}

// ========== Offline Changes Operations ==========

export async function saveOfflineChange(
  collection: string,
  data: unknown,
  action: 'create' | 'update' | 'delete'
): Promise<string> {
  const db = await getDB();
  const id = generateId();
  
  await db.put('offlineChanges', {
    id,
    collection,
    data,
    action,
    timestamp: Date.now(),
    synced: false,
  });
  
  return id;
}

export async function getUnsyncedChanges(): Promise<Array<{
  id: string;
  collection: string;
  data: unknown;
  action: 'create' | 'update' | 'delete';
  timestamp: number;
  synced: boolean;
}>> {
  const db = await getDB();
  const tx = db.transaction('offlineChanges', 'readonly');
  const index = tx.store.index('by-synced');
  
  // Get all unsynced items (synced = false, which is 0 when indexed)
  const changes = await index.getAll(IDBKeyRange.only(0));
  await tx.done;
  
  return changes;
}

export async function markChangeSynced(id: string): Promise<void> {
  const db = await getDB();
  const change = await db.get('offlineChanges', id);
  
  if (change) {
    change.synced = true;
    await db.put('offlineChanges', change);
  }
}

export async function deleteOfflineChange(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('offlineChanges', id);
}

export async function clearSyncedChanges(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('offlineChanges', 'readwrite');
  const index = tx.store.index('by-synced');
  
  let cursor = await index.openCursor(IDBKeyRange.only(1));
  
  while (cursor) {
    await cursor.delete();
    cursor = await cursor.continue();
  }
  
  await tx.done;
}

// ========== Network Status ==========

export function isOnline(): boolean {
  return navigator.onLine;
}

export function onNetworkChange(callback: (online: boolean) => void): () => void {
  const handleOnline = () => callback(true);
  const handleOffline = () => callback(false);
  
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}
