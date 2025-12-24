/**
 * Offline Module Exports
 * Centralized exports for offline module utilities
 */

// Core offline utilities
export {
  withOfflineSupport,
  useOfflineModule,
  type OfflineModuleProps,
} from '@/lib/offline-module-wrapper';

// Context and hooks
export {
  OfflineProvider,
  useOffline,
  useModuleOffline,
} from '@/contexts/OfflineContext';

// Storage utilities
export {
  saveOfflineChange,
  getUnsyncedChanges,
  addToSyncQueue,
  cacheData,
  getCachedData,
  isOnline,
  onNetworkChange,
  saveModuleState,
  getModuleState,
} from '@/lib/offline-storage';

// Sync manager
export { syncManager, type SyncStatus } from '@/lib/sync-manager';

// Conflict resolution
export {
  storeConflict,
  getUnresolvedConflicts,
  resolveConflict,
  detectConflict,
  simpleMerge,
  type ConflictData,
  type ConflictResolutionStrategy,
} from '@/lib/conflict-resolution';

// Background sync
export {
  initBackgroundSync,
  registerAutoSync,
  registerManualSync,
  triggerManualSync,
  isBackgroundSyncSupported,
  queueSyncRequest,
  onSyncEvent,
} from '@/lib/background-sync';

// UI Components
export { ConflictResolutionDialog, ConflictIndicator, useConflicts } from '@/components/sync';
export { OfflineIndicator } from '@/components/pwa/OfflineIndicator';

/**
 * QUICK START GUIDE FOR NEW MODULES
 * =================================
 * 
 * Option 1: Using the useOfflineModule hook (Recommended)
 * --------------------------------------------------------
 * 
 * import { useOfflineModule } from '@/lib/offline';
 * 
 * function MyNewModule() {
 *   const {
 *     isOnline,
 *     isSyncing,
 *     pendingChanges,
 *     saveData,
 *     updateData,
 *     deleteData,
 *     cacheData,
 *     getCachedData,
 *     triggerSync,
 *   } = useOfflineModule('my-module-key');
 * 
 *   // Use saveData instead of direct API calls
 *   const handleSave = async (data) => {
 *     await saveData('collection-name', data);
 *   };
 * 
 *   // Show offline indicator
 *   if (!isOnline) {
 *     return <OfflineBanner pendingChanges={pendingChanges} />;
 *   }
 * 
 *   return <YourModuleUI />;
 * }
 * 
 * 
 * Option 2: Using the HOC (Higher-Order Component)
 * ------------------------------------------------
 * 
 * import { withOfflineSupport, OfflineModuleProps } from '@/lib/offline';
 * 
 * function MyModuleBase(props: MyModuleProps & OfflineModuleProps) {
 *   const { isOnline, saveData, pendingChanges } = props;
 *   // Your component logic
 * }
 * 
 * export const MyModule = withOfflineSupport('my-module', MyModuleBase, {
 *   apiBasePath: '/api/my-module',
 *   showOfflineIndicator: true,
 * });
 * 
 * 
 * FEATURES AUTOMATICALLY INCLUDED:
 * ================================
 * 
 * ✅ Offline data persistence (IndexedDB)
 * ✅ Automatic sync when back online
 * ✅ Background sync (even when app is closed)
 * ✅ Conflict detection and resolution
 * ✅ Retry logic with exponential backoff
 * ✅ Periodic sync checks
 * ✅ Page visibility sync triggers
 * ✅ Visual offline indicators
 * ✅ Pending changes counter
 * 
 */
