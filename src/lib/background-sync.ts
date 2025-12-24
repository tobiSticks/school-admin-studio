/**
 * Background Sync Utilities
 * Provides interface for registering and managing background sync
 */

import { Workbox } from 'workbox-window';

let wb: Workbox | null = null;
let swRegistration: ServiceWorkerRegistration | null = null;

// Callbacks for sync events
type SyncEventCallback = (event: SyncEventData) => void;
const syncEventListeners: Set<SyncEventCallback> = new Set();

interface SyncEventData {
  type: string;
  url?: string;
  tag?: string;
  timestamp: number;
  success?: boolean;
  error?: string;
}

interface QueuedRequest {
  url: string;
  method: string;
  headers?: Record<string, string>;
  body?: unknown;
  priority?: 'auto' | 'manual';
}

interface SWMessageResponse {
  success?: boolean;
  pendingSyncs?: string[];
  error?: string;
  timestamp?: number;
}

/**
 * Initialize the background sync system
 */
export async function initBackgroundSync(): Promise<boolean> {
  if (!('serviceWorker' in navigator)) {
    console.warn('[BackgroundSync] Service Workers not supported');
    return false;
  }

  try {
    // Initialize Workbox
    wb = new Workbox('/sw.js', { type: 'module' });
    
    // Listen for messages from SW
    navigator.serviceWorker.addEventListener('message', handleSWMessage);
    
    // Register the service worker
    const registration = await wb.register();
    swRegistration = registration || null;
    
    // Try to register periodic sync if available
    await registerPeriodicSync();
    
    console.log('[BackgroundSync] Initialized successfully');
    return true;
  } catch (error) {
    console.error('[BackgroundSync] Initialization failed:', error);
    return false;
  }
}

/**
 * Handle messages from Service Worker
 */
function handleSWMessage(event: MessageEvent): void {
  const data = event.data as SyncEventData;
  
  if (!data?.type) return;
  
  console.log('[BackgroundSync] Message from SW:', data);
  
  // Notify all listeners
  syncEventListeners.forEach(callback => {
    try {
      callback(data);
    } catch (error) {
      console.error('[BackgroundSync] Listener error:', error);
    }
  });
}

/**
 * Subscribe to sync events
 */
export function onSyncEvent(callback: SyncEventCallback): () => void {
  syncEventListeners.add(callback);
  return () => syncEventListeners.delete(callback);
}

/**
 * Check if Background Sync is supported
 */
export function isBackgroundSyncSupported(): boolean {
  return 'serviceWorker' in navigator && 'SyncManager' in window;
}

/**
 * Check if Periodic Background Sync is supported
 */
export function isPeriodicSyncSupported(): boolean {
  return 'serviceWorker' in navigator && 'PeriodicSyncManager' in window;
}

/**
 * Register for automatic background sync
 */
export async function registerAutoSync(): Promise<boolean> {
  if (!isBackgroundSyncSupported()) {
    console.warn('[BackgroundSync] Background Sync not supported');
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    await registration.sync.register('auto-sync');
    console.log('[BackgroundSync] Auto sync registered');
    return true;
  } catch (error) {
    console.error('[BackgroundSync] Failed to register auto sync:', error);
    return false;
  }
}

/**
 * Register for manual/priority background sync
 */
export async function registerManualSync(): Promise<boolean> {
  if (!isBackgroundSyncSupported()) {
    console.warn('[BackgroundSync] Background Sync not supported');
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    await registration.sync.register('manual-sync');
    console.log('[BackgroundSync] Manual sync registered');
    return true;
  } catch (error) {
    console.error('[BackgroundSync] Failed to register manual sync:', error);
    return false;
  }
}

/**
 * Register for periodic background sync (if supported)
 */
export async function registerPeriodicSync(intervalMinutes: number = 60): Promise<boolean> {
  if (!isPeriodicSyncSupported()) {
    console.log('[BackgroundSync] Periodic Sync not supported');
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    
    // Check permission status
    const status = await navigator.permissions.query({
      name: 'periodic-background-sync' as PermissionName,
    });

    if (status.state === 'granted') {
      const periodicSync = (registration as ServiceWorkerRegistrationWithPeriodicSync).periodicSync;
      if (periodicSync) {
        await periodicSync.register('periodic-data-sync', {
          minInterval: intervalMinutes * 60 * 1000,
        });
        console.log(`[BackgroundSync] Periodic sync registered (${intervalMinutes} min interval)`);
        return true;
      }
    }
    console.log('[BackgroundSync] Periodic sync permission not granted');
    return false;
  } catch (error) {
    console.error('[BackgroundSync] Failed to register periodic sync:', error);
    return false;
  }
}

/**
 * Unregister periodic sync
 */
export async function unregisterPeriodicSync(): Promise<boolean> {
  if (!isPeriodicSyncSupported()) return false;

  try {
    const registration = await navigator.serviceWorker.ready;
    const periodicSync = (registration as ServiceWorkerRegistrationWithPeriodicSync).periodicSync;
    if (periodicSync) {
      await periodicSync.unregister('periodic-data-sync');
      console.log('[BackgroundSync] Periodic sync unregistered');
      return true;
    }
    return false;
  } catch (error) {
    console.error('[BackgroundSync] Failed to unregister periodic sync:', error);
    return false;
  }
}

/**
 * Queue a request for background sync
 */
export async function queueSyncRequest(request: QueuedRequest): Promise<boolean> {
  if (!swRegistration) {
    console.warn('[BackgroundSync] Service Worker not registered');
    return false;
  }

  try {
    const result = await sendMessageToSW({
      type: 'QUEUE_SYNC_REQUEST',
      payload: request,
    });
    
    // Also register for sync to ensure it gets processed
    if (request.priority === 'manual') {
      await registerManualSync();
    } else {
      await registerAutoSync();
    }
    
    return result?.success === true;
  } catch (error) {
    console.error('[BackgroundSync] Failed to queue sync request:', error);
    return false;
  }
}

/**
 * Trigger manual sync immediately
 */
export async function triggerManualSync(): Promise<boolean> {
  try {
    // First try to trigger via SW message
    const result = await sendMessageToSW({ type: 'TRIGGER_MANUAL_SYNC' });
    
    if (result?.success === true) {
      console.log('[BackgroundSync] Manual sync triggered via SW');
      return true;
    }
    
    // Fallback to direct sync registration
    return await registerManualSync();
  } catch (error) {
    console.error('[BackgroundSync] Failed to trigger manual sync:', error);
    return false;
  }
}

/**
 * Get current sync status
 */
export async function getSyncStatus(): Promise<{
  pendingSyncs: string[];
  backgroundSyncSupported: boolean;
  periodicSyncSupported: boolean;
}> {
  const status = {
    pendingSyncs: [] as string[],
    backgroundSyncSupported: isBackgroundSyncSupported(),
    periodicSyncSupported: isPeriodicSyncSupported(),
  };

  if (!isBackgroundSyncSupported()) {
    return status;
  }

  try {
    const result = await sendMessageToSW({ type: 'GET_SYNC_STATUS' });
    if (result?.success === true && Array.isArray(result.pendingSyncs)) {
      status.pendingSyncs = result.pendingSyncs;
    }
  } catch (error) {
    console.error('[BackgroundSync] Failed to get sync status:', error);
  }

  return status;
}

/**
 * Clear all cached data via SW
 */
export async function clearAllCaches(): Promise<boolean> {
  try {
    const result = await sendMessageToSW({ type: 'CLEAR_CACHES' });
    return result?.success === true;
  } catch (error) {
    console.error('[BackgroundSync] Failed to clear caches:', error);
    return false;
  }
}

/**
 * Send a message to the Service Worker and wait for response
 */
async function sendMessageToSW(message: unknown): Promise<SWMessageResponse | null> {
  if (!navigator.serviceWorker.controller) {
    console.warn('[BackgroundSync] No active Service Worker controller');
    return null;
  }

  return new Promise((resolve) => {
    const messageChannel = new MessageChannel();
    
    messageChannel.port1.onmessage = (event) => {
      resolve(event.data as SWMessageResponse);
    };

    // Timeout after 5 seconds
    const timeout = setTimeout(() => resolve(null), 5000);

    messageChannel.port1.onmessage = (event) => {
      clearTimeout(timeout);
      resolve(event.data as SWMessageResponse);
    };

    navigator.serviceWorker.controller.postMessage(message, [messageChannel.port2]);
  });
}

/**
 * Check if the app can sync in background
 */
export function canSyncInBackground(): boolean {
  return isBackgroundSyncSupported() && navigator.onLine === false;
}

// Type definitions for Periodic Sync
interface PeriodicSyncManager {
  register(tag: string, options?: { minInterval: number }): Promise<void>;
  getTags(): Promise<string[]>;
  unregister(tag: string): Promise<void>;
}

interface ServiceWorkerRegistrationWithPeriodicSync extends ServiceWorkerRegistration {
  periodicSync?: PeriodicSyncManager;
}
