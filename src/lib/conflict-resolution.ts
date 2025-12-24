/**
 * Conflict Resolution Types and Utilities
 * Handles detection and resolution of sync conflicts
 */

import { getDB, generateId } from './offline-storage';

export interface ConflictData<T = unknown> {
  id: string;
  entityId: string;
  entityType: string;
  collection: string;
  localVersion: T;
  serverVersion: T;
  localTimestamp: number;
  serverTimestamp: number;
  createdAt: number;
  resolved: boolean;
  resolution?: 'local' | 'server' | 'merged' | 'dismissed';
  mergedData?: T;
}

export type ConflictResolutionStrategy = 'local' | 'server' | 'merge' | 'dismiss';

/**
 * Store a new conflict for resolution
 */
export async function storeConflict<T>(
  entityId: string,
  entityType: string,
  collection: string,
  localVersion: T,
  serverVersion: T,
  localTimestamp: number,
  serverTimestamp: number
): Promise<string> {
  const db = await getDB();
  const id = generateId();
  
  const conflict: ConflictData<T> = {
    id,
    entityId,
    entityType,
    collection,
    localVersion,
    serverVersion,
    localTimestamp,
    serverTimestamp,
    createdAt: Date.now(),
    resolved: false,
  };

  // Store in IndexedDB - we'll use cachedData store for this
  await db.put('cachedData', {
    key: `conflict:${id}`,
    data: conflict,
    timestamp: Date.now(),
    expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000), // 7 days
  });

  return id;
}

/**
 * Get all unresolved conflicts
 */
export async function getUnresolvedConflicts(): Promise<ConflictData[]> {
  const db = await getDB();
  const allCached = await db.getAll('cachedData');
  
  return allCached
    .filter(item => item.key.startsWith('conflict:'))
    .map(item => item.data as ConflictData)
    .filter(conflict => !conflict.resolved)
    .sort((a, b) => b.createdAt - a.createdAt);
}

/**
 * Get a specific conflict by ID
 */
export async function getConflict(conflictId: string): Promise<ConflictData | null> {
  const db = await getDB();
  const cached = await db.get('cachedData', `conflict:${conflictId}`);
  return cached ? (cached.data as ConflictData) : null;
}

/**
 * Resolve a conflict with a chosen strategy
 */
export async function resolveConflict<T>(
  conflictId: string,
  strategy: ConflictResolutionStrategy,
  mergedData?: T
): Promise<{ success: boolean; resolvedData: T | null }> {
  const db = await getDB();
  const cached = await db.get('cachedData', `conflict:${conflictId}`);
  
  if (!cached) {
    return { success: false, resolvedData: null };
  }

  const conflict = cached.data as ConflictData<T>;
  let resolvedData: T | null = null;

  switch (strategy) {
    case 'local':
      resolvedData = conflict.localVersion;
      conflict.resolution = 'local';
      break;
    case 'server':
      resolvedData = conflict.serverVersion;
      conflict.resolution = 'server';
      break;
    case 'merge':
      if (!mergedData) {
        return { success: false, resolvedData: null };
      }
      resolvedData = mergedData;
      conflict.resolution = 'merged';
      conflict.mergedData = mergedData;
      break;
    case 'dismiss':
      conflict.resolution = 'dismissed';
      break;
  }

  conflict.resolved = true;

  await db.put('cachedData', {
    key: `conflict:${conflictId}`,
    data: conflict,
    timestamp: Date.now(),
    expiresAt: Date.now() + (24 * 60 * 60 * 1000), // Keep for 1 day after resolution
  });

  return { success: true, resolvedData };
}

/**
 * Delete a resolved conflict
 */
export async function deleteConflict(conflictId: string): Promise<void> {
  const db = await getDB();
  await db.delete('cachedData', `conflict:${conflictId}`);
}

/**
 * Clear all resolved conflicts
 */
export async function clearResolvedConflicts(): Promise<number> {
  const db = await getDB();
  const allCached = await db.getAll('cachedData');
  
  const resolvedConflicts = allCached
    .filter(item => item.key.startsWith('conflict:'))
    .filter(item => (item.data as ConflictData).resolved);

  for (const item of resolvedConflicts) {
    await db.delete('cachedData', item.key);
  }

  return resolvedConflicts.length;
}

/**
 * Get conflict count
 */
export async function getConflictCount(): Promise<{ total: number; unresolved: number }> {
  const db = await getDB();
  const allCached = await db.getAll('cachedData');
  
  const conflicts = allCached
    .filter(item => item.key.startsWith('conflict:'))
    .map(item => item.data as ConflictData);

  return {
    total: conflicts.length,
    unresolved: conflicts.filter(c => !c.resolved).length,
  };
}

/**
 * Detect if there's a conflict between local and server data
 */
export function detectConflict<T extends { updatedAt?: number | string }>(
  localData: T,
  serverData: T,
  localTimestamp: number
): boolean {
  const serverTimestamp = serverData.updatedAt 
    ? (typeof serverData.updatedAt === 'string' 
        ? new Date(serverData.updatedAt).getTime() 
        : serverData.updatedAt)
    : 0;

  // Conflict exists if both were modified after a common ancestor
  // and the modifications are different
  if (serverTimestamp > localTimestamp) {
    // Server has newer data - check if local also has changes
    const localStr = JSON.stringify(localData);
    const serverStr = JSON.stringify(serverData);
    return localStr !== serverStr;
  }

  return false;
}

/**
 * Simple merge strategy - combines non-conflicting fields
 */
export function simpleMerge(
  localData: Record<string, unknown>,
  serverData: Record<string, unknown>,
  preferServer: boolean = true
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...localData };

  for (const key of Object.keys(serverData)) {
    const localValue = localData[key];
    const serverValue = serverData[key];

    // If values are the same, keep it
    if (JSON.stringify(localValue) === JSON.stringify(serverValue)) {
      continue;
    }

    // If one is null/undefined and other isn't, take the defined one
    if (localValue == null && serverValue != null) {
      merged[key] = serverValue;
    } else if (serverValue == null && localValue != null) {
      // Keep local value
    } else {
      // Both have values and they differ - use preference
      merged[key] = preferServer ? serverValue : localValue;
    }
  }

  return merged;
}
