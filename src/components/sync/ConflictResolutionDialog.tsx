/**
 * Conflict Resolution Dialog Component
 * Provides UI for resolving sync conflicts between local and server data
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  AlertTriangle,
  Clock,
  Cloud,
  Smartphone,
  GitMerge,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import {
  ConflictData,
  getUnresolvedConflicts,
  resolveConflict,
  simpleMerge,
  getConflictCount,
} from '@/lib/conflict-resolution';
import { toast } from '@/hooks/use-toast';

interface ConflictResolutionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onResolved?: () => void;
}

export function ConflictResolutionDialog({
  open,
  onOpenChange,
  onResolved,
}: ConflictResolutionDialogProps) {
  const [conflicts, setConflicts] = useState<ConflictData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isResolving, setIsResolving] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'local' | 'server' | 'diff'>('diff');

  const loadConflicts = useCallback(async () => {
    const unresolvedConflicts = await getUnresolvedConflicts();
    setConflicts(unresolvedConflicts);
    if (currentIndex >= unresolvedConflicts.length) {
      setCurrentIndex(Math.max(0, unresolvedConflicts.length - 1));
    }
  }, [currentIndex]);

  useEffect(() => {
    if (open) {
      loadConflicts();
    }
  }, [open, loadConflicts]);

  const currentConflict = conflicts[currentIndex];

  const handleResolve = async (strategy: 'local' | 'server' | 'merge' | 'dismiss') => {
    if (!currentConflict) return;

    setIsResolving(true);
    try {
      let mergedData;
      if (strategy === 'merge') {
        mergedData = simpleMerge(
          currentConflict.localVersion as Record<string, unknown>,
          currentConflict.serverVersion as Record<string, unknown>
        );
      }

      const result = await resolveConflict(currentConflict.id, strategy, mergedData);

      if (result.success) {
        toast({
          title: 'Conflict Resolved',
          description: `Used ${strategy} strategy to resolve the conflict.`,
        });

        await loadConflicts();
        onResolved?.();

        if (conflicts.length <= 1) {
          onOpenChange(false);
        }
      }
    } catch (error) {
      toast({
        title: 'Resolution Failed',
        description: 'Failed to resolve the conflict. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsResolving(false);
    }
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const renderDataView = (data: unknown, label: string) => {
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          {label === 'Local' ? (
            <Smartphone className="h-4 w-4 text-blue-500" />
          ) : (
            <Cloud className="h-4 w-4 text-green-500" />
          )}
          {label} Version
        </div>
        <ScrollArea className="h-64 rounded-md border bg-muted/30 p-3">
          <pre className="text-xs whitespace-pre-wrap break-all">
            {JSON.stringify(data, null, 2)}
          </pre>
        </ScrollArea>
      </div>
    );
  };

  const renderDiffView = () => {
    if (!currentConflict) return null;

    const localData = currentConflict.localVersion as Record<string, unknown>;
    const serverData = currentConflict.serverVersion as Record<string, unknown>;
    const allKeys = [...new Set([...Object.keys(localData), ...Object.keys(serverData)])];

    return (
      <ScrollArea className="h-64">
        <div className="space-y-2 p-2">
          {allKeys.map((key) => {
            const localValue = JSON.stringify(localData[key]);
            const serverValue = JSON.stringify(serverData[key]);
            const isDifferent = localValue !== serverValue;

            return (
              <div
                key={key}
                className={`rounded-md p-2 text-sm ${
                  isDifferent
                    ? 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
                    : 'bg-muted/30'
                }`}
              >
                <div className="font-medium text-muted-foreground">{key}</div>
                {isDifferent ? (
                  <div className="mt-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <Smartphone className="h-3 w-3 text-blue-500" />
                      <span className="text-xs text-blue-600 dark:text-blue-400 break-all">
                        {localValue ?? 'undefined'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Cloud className="h-3 w-3 text-green-500" />
                      <span className="text-xs text-green-600 dark:text-green-400 break-all">
                        {serverValue ?? 'undefined'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs break-all">{localValue}</div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    );
  };

  if (conflicts.length === 0) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Check className="h-5 w-5 text-green-500" />
              No Conflicts
            </DialogTitle>
            <DialogDescription>
              All data is synchronized. There are no conflicts to resolve.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => onOpenChange(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            Resolve Sync Conflict
          </DialogTitle>
          <DialogDescription>
            The same data was modified both offline and on the server. Choose how to resolve this conflict.
          </DialogDescription>
        </DialogHeader>

        {currentConflict && (
          <div className="space-y-4">
            {/* Conflict Info */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{currentConflict.entityType}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {currentConflict.collection}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground">
                  ID: {currentConflict.entityId}
                </div>
              </div>
              {conflicts.length > 1 && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                    disabled={currentIndex === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">
                    {currentIndex + 1} of {conflicts.length}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCurrentIndex(Math.min(conflicts.length - 1, currentIndex + 1))}
                    disabled={currentIndex === conflicts.length - 1}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Timestamps */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Local: {formatTimestamp(currentConflict.localTimestamp)}</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4" />
                <span>Server: {formatTimestamp(currentConflict.serverTimestamp)}</span>
              </div>
            </div>

            <Separator />

            {/* Data Comparison */}
            <Tabs value={selectedTab} onValueChange={(v) => setSelectedTab(v as typeof selectedTab)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="diff">
                  <GitMerge className="h-4 w-4 mr-2" />
                  Differences
                </TabsTrigger>
                <TabsTrigger value="local">
                  <Smartphone className="h-4 w-4 mr-2" />
                  Local
                </TabsTrigger>
                <TabsTrigger value="server">
                  <Cloud className="h-4 w-4 mr-2" />
                  Server
                </TabsTrigger>
              </TabsList>
              <TabsContent value="diff" className="mt-4">
                {renderDiffView()}
              </TabsContent>
              <TabsContent value="local" className="mt-4">
                {renderDataView(currentConflict.localVersion, 'Local')}
              </TabsContent>
              <TabsContent value="server" className="mt-4">
                {renderDataView(currentConflict.serverVersion, 'Server')}
              </TabsContent>
            </Tabs>
          </div>
        )}

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => handleResolve('dismiss')}
              disabled={isResolving}
              className="flex-1 sm:flex-none"
            >
              <X className="h-4 w-4 mr-2" />
              Dismiss
            </Button>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="secondary"
              onClick={() => handleResolve('local')}
              disabled={isResolving}
              className="flex-1 sm:flex-none"
            >
              <Smartphone className="h-4 w-4 mr-2" />
              Keep Local
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleResolve('server')}
              disabled={isResolving}
              className="flex-1 sm:flex-none"
            >
              <Cloud className="h-4 w-4 mr-2" />
              Keep Server
            </Button>
            <Button
              onClick={() => handleResolve('merge')}
              disabled={isResolving}
              className="flex-1 sm:flex-none"
            >
              {isResolving ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <GitMerge className="h-4 w-4 mr-2" />
              )}
              Auto Merge
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Hook for conflict monitoring
export function useConflicts() {
  const [conflictCount, setConflictCount] = useState({ total: 0, unresolved: 0 });
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const refreshCount = useCallback(async () => {
    const count = await getConflictCount();
    setConflictCount(count);
  }, []);

  useEffect(() => {
    refreshCount();
    const interval = setInterval(refreshCount, 10000);
    return () => clearInterval(interval);
  }, [refreshCount]);

  return {
    conflictCount,
    hasConflicts: conflictCount.unresolved > 0,
    isDialogOpen,
    openDialog: () => setIsDialogOpen(true),
    closeDialog: () => setIsDialogOpen(false),
    setIsDialogOpen,
    refreshCount,
  };
}
