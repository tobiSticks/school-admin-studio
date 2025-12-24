/**
 * Offline-Enabled Module Template
 * 
 * This is a template/example showing how to create a new module
 * with full offline support. Copy this pattern for new modules.
 * 
 * Key features automatically included:
 * - Offline data persistence
 * - Automatic sync when online
 * - Conflict detection and resolution
 * - Background sync support
 * - Visual offline indicators
 */

import React, { useState, useEffect } from 'react';
import { useOfflineModule } from '@/lib/offline-module-wrapper';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, Save, Trash2, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

// Define your module's data types
interface ExampleItem {
  id?: string;
  title: string;
  description: string;
  createdAt?: number;
  updatedAt?: number;
}

// Module key - must be unique across the app
const MODULE_KEY = 'example-module';
const COLLECTION_NAME = 'items';

export function OfflineModuleTemplate() {
  // Initialize offline support for this module
  const {
    isOnline,
    isSyncing,
    pendingChanges,
    saveData,
    updateData,
    deleteData,
    cacheData,
    getCachedData,
    triggerSync,
  } = useOfflineModule(MODULE_KEY, {
    apiBasePath: '/api/example',
    onSync: async () => {
      // Called when sync completes - refresh your data here
      console.log('[ExampleModule] Sync completed, refreshing data...');
      await loadItems();
    },
    onOffline: () => {
      console.log('[ExampleModule] Gone offline');
    },
    onOnline: () => {
      console.log('[ExampleModule] Back online');
    },
  });

  // Local state
  const [items, setItems] = useState<ExampleItem[]>([]);
  const [newItem, setNewItem] = useState({ title: '', description: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load items from cache or server
  const loadItems = async () => {
    setIsLoading(true);
    try {
      // Try to get cached data first
      const cached = await getCachedData<ExampleItem[]>();
      if (cached) {
        setItems(cached);
      }

      // If online, fetch fresh data
      if (isOnline) {
        try {
          const response = await fetch(`/api/example/${COLLECTION_NAME}`);
          if (response.ok) {
            const serverItems = await response.json();
            setItems(serverItems);
            // Update cache with fresh data
            await cacheData(serverItems);
          }
        } catch (error) {
          console.warn('[ExampleModule] Failed to fetch from server, using cache');
        }
      }
    } catch (error) {
      console.error('[ExampleModule] Failed to load items:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadItems();
  }, []);

  // Save new item
  const handleSave = async () => {
    if (!newItem.title.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Title is required',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      const id = await saveData<ExampleItem>(COLLECTION_NAME, {
        title: newItem.title,
        description: newItem.description,
      });

      // Add to local state
      setItems(prev => [...prev, {
        id,
        title: newItem.title,
        description: newItem.description,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }]);

      // Update cache
      await cacheData([...items, { id, ...newItem }]);

      // Clear form
      setNewItem({ title: '', description: '' });

      toast({
        title: isOnline ? 'Item Saved' : 'Saved Offline',
        description: isOnline 
          ? 'Item has been saved to the server.'
          : 'Item will sync when you\'re back online.',
      });
    } catch (error) {
      toast({
        title: 'Save Failed',
        description: 'Failed to save item. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Delete item
  const handleDelete = async (id: string) => {
    try {
      await deleteData(COLLECTION_NAME, id);
      
      // Remove from local state
      const updatedItems = items.filter(item => item.id !== id);
      setItems(updatedItems);
      
      // Update cache
      await cacheData(updatedItems);

      toast({
        title: isOnline ? 'Item Deleted' : 'Deletion Queued',
        description: isOnline 
          ? 'Item has been deleted.'
          : 'Deletion will sync when you\'re back online.',
      });
    } catch (error) {
      toast({
        title: 'Delete Failed',
        description: 'Failed to delete item.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Offline Status Banner */}
      {!isOnline && (
        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <WifiOff className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-700 dark:text-yellow-400">
                  You're working offline
                </p>
                <p className="text-sm text-yellow-600 dark:text-yellow-500">
                  Changes will sync automatically when connected
                </p>
              </div>
            </div>
            {pendingChanges > 0 && (
              <Badge variant="outline" className="bg-yellow-100 text-yellow-700 border-yellow-300">
                {pendingChanges} pending
              </Badge>
            )}
          </div>
        </div>
      )}

      {/* Syncing Indicator */}
      {isSyncing && (
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
          <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Syncing your data...</span>
          </div>
        </div>
      )}

      {/* Module Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Offline Module Example</span>
            <div className="flex items-center gap-2">
              {isOnline ? (
                <Badge variant="default" className="bg-green-500">
                  <Wifi className="h-3 w-3 mr-1" />
                  Online
                </Badge>
              ) : (
                <Badge variant="secondary" className="bg-yellow-500 text-white">
                  <WifiOff className="h-3 w-3 mr-1" />
                  Offline
                </Badge>
              )}
              {isOnline && pendingChanges > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={triggerSync}
                  disabled={isSyncing}
                >
                  <RefreshCw className={`h-4 w-4 mr-1 ${isSyncing ? 'animate-spin' : ''}`} />
                  Sync Now
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add New Item Form */}
          <div className="flex gap-2">
            <Input
              placeholder="Title"
              value={newItem.title}
              onChange={(e) => setNewItem(prev => ({ ...prev, title: e.target.value }))}
            />
            <Input
              placeholder="Description"
              value={newItem.description}
              onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
            />
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Items List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No items yet. Add one above!
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => item.id && handleDelete(item.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * HOW TO USE THIS PATTERN IN NEW MODULES:
 * 
 * 1. Import the useOfflineModule hook:
 *    import { useOfflineModule } from '@/lib/offline-module-wrapper';
 * 
 * 2. Initialize it with your module key:
 *    const { isOnline, saveData, updateData, deleteData, ... } = useOfflineModule('your-module-key');
 * 
 * 3. Use saveData/updateData/deleteData for all data operations:
 *    - They automatically handle offline/online states
 *    - They queue changes for sync when offline
 *    - They update local cache automatically
 * 
 * 4. Use cacheData/getCachedData for local state persistence:
 *    - Cache your data for offline access
 *    - Retrieve cached data when loading
 * 
 * 5. Add the offline indicator UI (optional):
 *    - Show when !isOnline
 *    - Display pendingChanges count
 *    - Show isSyncing state
 * 
 * 6. Handle the onSync callback to refresh data after sync completes
 */
