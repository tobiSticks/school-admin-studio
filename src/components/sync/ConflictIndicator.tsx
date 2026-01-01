/**
 * Conflict Indicator Component
 * Shows when there are unresolved sync conflicts
 */

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ConflictResolutionDialog, useConflicts } from './ConflictResolutionDialog';

export function ConflictIndicator() {
  const { conflictCount, hasConflicts, isDialogOpen, setIsDialogOpen, refreshCount } = useConflicts();

  if (!hasConflicts) {
    return null;
  }

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="relative text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
            onClick={() => setIsDialogOpen(true)}
          >
            <AlertTriangle className="h-4 w-4" />
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
            >
              {conflictCount.unresolved}
            </Badge>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{conflictCount.unresolved} sync conflict(s) need resolution</p>
        </TooltipContent>
      </Tooltip>

      <ConflictResolutionDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onResolved={refreshCount}
      />
    </>
  );
}
