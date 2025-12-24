/**
 * Custom Service Worker with Background Sync Support
 * Handles offline sync even when app is closed
 */

/// <reference lib="webworker" />

import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { BackgroundSyncPlugin, Queue } from 'workbox-background-sync';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

declare const self: ServiceWorkerGlobalScope;

// Precache static assets
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// ========== Background Sync Queues ==========

// Queue for automatic background sync
const autoSyncQueue = new Queue('auto-sync-queue', {
  maxRetentionTime: 24 * 60, // 24 hours in minutes
  onSync: async ({ queue }) => {
    console.log('[SW] Background sync triggered for auto-sync-queue');
    
    let entry;
    while ((entry = await queue.shiftRequest())) {
      try {
        const response = await fetch(entry.request.clone());
        
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        
        console.log('[SW] Successfully synced:', entry.request.url);
        
        // Notify clients of successful sync
        const clients = await self.clients.matchAll();
        clients.forEach(client => {
          client.postMessage({
            type: 'BACKGROUND_SYNC_SUCCESS',
            url: entry?.request.url,
            timestamp: Date.now(),
          });
        });
      } catch (error) {
        console.error('[SW] Sync failed, re-queuing:', error);
        await queue.unshiftRequest(entry);
        throw error;
      }
    }
    
    // Notify clients that sync is complete
    const clients = await self.clients.matchAll();
    clients.forEach(client => {
      client.postMessage({
        type: 'BACKGROUND_SYNC_COMPLETE',
        timestamp: Date.now(),
      });
    });
  },
});

// Queue for manual/priority sync
const manualSyncQueue = new Queue('manual-sync-queue', {
  maxRetentionTime: 48 * 60, // 48 hours for manual syncs
  onSync: async ({ queue }) => {
    console.log('[SW] Background sync triggered for manual-sync-queue');
    
    let entry;
    while ((entry = await queue.shiftRequest())) {
      try {
        const response = await fetch(entry.request.clone());
        
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        
        console.log('[SW] Successfully synced manual request:', entry.request.url);
        
        const clients = await self.clients.matchAll();
        clients.forEach(client => {
          client.postMessage({
            type: 'MANUAL_SYNC_SUCCESS',
            url: entry?.request.url,
            timestamp: Date.now(),
          });
        });
      } catch (error) {
        console.error('[SW] Manual sync failed, re-queuing:', error);
        await queue.unshiftRequest(entry);
        throw error;
      }
    }
    
    const clients = await self.clients.matchAll();
    clients.forEach(client => {
      client.postMessage({
        type: 'MANUAL_SYNC_COMPLETE',
        timestamp: Date.now(),
      });
    });
  },
});

// ========== Cache Strategies ==========

// Google Fonts - Cache First
registerRoute(
  /^https:\/\/fonts\.googleapis\.com\/.*/i,
  new CacheFirst({
    cacheName: 'google-fonts-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365, // 1 year
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);

registerRoute(
  /^https:\/\/fonts\.gstatic\.com\/.*/i,
  new CacheFirst({
    cacheName: 'gstatic-fonts-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);

// Images - Cache First
registerRoute(
  /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i,
  new CacheFirst({
    cacheName: 'images-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
      }),
    ],
  })
);

// API GET requests - Stale While Revalidate
registerRoute(
  ({ url, request }) => url.pathname.startsWith('/api/') && request.method === 'GET',
  new StaleWhileRevalidate({
    cacheName: 'api-get-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 60 * 60 * 24, // 1 day
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);

// API mutation requests with background sync
const apiMutationPlugin = new BackgroundSyncPlugin('api-mutations', {
  maxRetentionTime: 24 * 60,
});

registerRoute(
  ({ url, request }) => 
    url.pathname.startsWith('/api/') && 
    ['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method),
  new NetworkFirst({
    cacheName: 'api-mutate-cache',
    plugins: [
      apiMutationPlugin,
      new CacheableResponsePlugin({
        statuses: [0, 200, 201, 204],
      }),
    ],
    networkTimeoutSeconds: 10,
  }),
  'POST'
);

registerRoute(
  ({ url, request }) => 
    url.pathname.startsWith('/api/') && 
    request.method === 'PUT',
  new NetworkFirst({
    cacheName: 'api-mutate-cache',
    plugins: [
      apiMutationPlugin,
    ],
    networkTimeoutSeconds: 10,
  }),
  'PUT'
);

registerRoute(
  ({ url, request }) => 
    url.pathname.startsWith('/api/') && 
    request.method === 'DELETE',
  new NetworkFirst({
    cacheName: 'api-mutate-cache',
    plugins: [
      apiMutationPlugin,
    ],
    networkTimeoutSeconds: 10,
  }),
  'DELETE'
);

// ========== Message Handlers ==========

self.addEventListener('message', async (event) => {
  const { type, payload } = event.data || {};

  switch (type) {
    case 'SKIP_WAITING':
      self.skipWaiting();
      break;

    case 'TRIGGER_MANUAL_SYNC':
      console.log('[SW] Manual sync requested');
      try {
        await self.registration.sync.register('manual-sync');
        if (event.ports[0]) {
          event.ports[0].postMessage({ success: true });
        }
      } catch (error) {
        console.error('[SW] Failed to register manual sync:', error);
        if (event.ports[0]) {
          event.ports[0].postMessage({ success: false, error: String(error) });
        }
      }
      break;

    case 'QUEUE_SYNC_REQUEST':
      console.log('[SW] Queuing sync request:', payload);
      try {
        const request = new Request(payload.url, {
          method: payload.method,
          headers: payload.headers,
          body: payload.body ? JSON.stringify(payload.body) : undefined,
        });
        
        if (payload.priority === 'manual') {
          await manualSyncQueue.pushRequest({ request });
        } else {
          await autoSyncQueue.pushRequest({ request });
        }
        
        if (event.ports[0]) {
          event.ports[0].postMessage({ success: true });
        }
      } catch (error) {
        console.error('[SW] Failed to queue sync request:', error);
        if (event.ports[0]) {
          event.ports[0].postMessage({ success: false, error: String(error) });
        }
      }
      break;

    case 'GET_SYNC_STATUS':
      try {
        const tags = await self.registration.sync.getTags();
        if (event.ports[0]) {
          event.ports[0].postMessage({ 
            success: true, 
            pendingSyncs: tags,
            timestamp: Date.now(),
          });
        }
      } catch (error) {
        if (event.ports[0]) {
          event.ports[0].postMessage({ success: false, error: String(error) });
        }
      }
      break;

    case 'CLEAR_CACHES':
      try {
        const cacheNames = await caches.keys();
        await Promise.all(
          cacheNames.map(name => caches.delete(name))
        );
        if (event.ports[0]) {
          event.ports[0].postMessage({ success: true });
        }
      } catch (error) {
        if (event.ports[0]) {
          event.ports[0].postMessage({ success: false, error: String(error) });
        }
      }
      break;
  }
});

// ========== Sync Event Handlers ==========

self.addEventListener('sync', (event) => {
  console.log('[SW] Sync event received:', event.tag);

  if (event.tag === 'auto-sync' || event.tag === 'manual-sync') {
    event.waitUntil(handleBackgroundSync(event.tag));
  }
});

async function handleBackgroundSync(tag: string): Promise<void> {
  console.log(`[SW] Handling background sync: ${tag}`);
  
  try {
    const clients = await self.clients.matchAll();
    clients.forEach(client => {
      client.postMessage({
        type: 'SYNC_STARTED',
        tag,
        timestamp: Date.now(),
      });
    });

    console.log(`[SW] Background sync completed: ${tag}`);
  } catch (error) {
    console.error(`[SW] Background sync failed: ${tag}`, error);
    throw error;
  }
}

// ========== Periodic Sync (if supported) ==========

self.addEventListener('periodicsync', (event) => {
  console.log('[SW] Periodic sync event:', event.tag);

  if (event.tag === 'periodic-data-sync') {
    event.waitUntil(handlePeriodicSync());
  }
});

async function handlePeriodicSync(): Promise<void> {
  console.log('[SW] Handling periodic sync');
  
  try {
    const clients = await self.clients.matchAll();
    clients.forEach(client => {
      client.postMessage({
        type: 'PERIODIC_SYNC_TRIGGER',
        timestamp: Date.now(),
      });
    });
  } catch (error) {
    console.error('[SW] Periodic sync failed:', error);
  }
}

// ========== Install & Activate ==========

self.addEventListener('install', () => {
  console.log('[SW] Installing service worker...');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('[SW] Activating service worker...');
  event.waitUntil(self.clients.claim());
});

// ========== Push Notifications ==========

self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    
    event.waitUntil(
      self.registration.showNotification(data.title || 'Sync Update', {
        body: data.body || 'Your data has been synced.',
        icon: '/pwa-192x192.png',
        badge: '/pwa-192x192.png',
        tag: 'sync-notification',
        data: data.data,
      })
    );
  } catch (error) {
    console.error('[SW] Push notification error:', error);
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(clients => {
      for (const client of clients) {
        if (client.url === '/' && 'focus' in client) {
          return client.focus();
        }
      }
      return self.clients.openWindow('/');
    })
  );
});
