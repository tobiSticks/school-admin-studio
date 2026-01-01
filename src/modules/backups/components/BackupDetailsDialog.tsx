import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { BackupRecord, AVAILABLE_MODULES } from '../types';
import { format } from 'date-fns';
import { Database, Calendar, HardDrive, User, Shield, Clock } from 'lucide-react';

interface BackupDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  backup: BackupRecord;
}

export const BackupDetailsDialog = ({ open, onOpenChange, backup }: BackupDetailsDialogProps) => {
  const moduleNames = backup.modules
    .map(id => AVAILABLE_MODULES.find(m => m.id === id)?.name || id)
    .join(', ');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Backup Details
          </DialogTitle>
          <DialogDescription>{backup.name}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="h-4 w-4" /> Created
              </p>
              <p className="font-medium">{format(new Date(backup.createdAt), 'PPp')}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <HardDrive className="h-4 w-4" /> Size
              </p>
              <p className="font-medium">{backup.size}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <User className="h-4 w-4" /> Created By
              </p>
              <p className="font-medium">{backup.createdBy}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Clock className="h-4 w-4" /> Retention
              </p>
              <p className="font-medium">{backup.retentionDays} days</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Type</p>
            <Badge variant={backup.type === 'full' ? 'default' : 'secondary'}>
              {backup.type.charAt(0).toUpperCase() + backup.type.slice(1)}
            </Badge>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Included Modules</p>
            <div className="flex flex-wrap gap-1">
              {backup.modules.map(moduleId => {
                const module = AVAILABLE_MODULES.find(m => m.id === moduleId);
                return (
                  <Badge key={moduleId} variant="outline">
                    {module?.name || moduleId}
                  </Badge>
                );
              })}
            </div>
          </div>

          {backup.checksum && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Shield className="h-4 w-4" /> Checksum
              </p>
              <code className="text-xs bg-muted px-2 py-1 rounded">{backup.checksum}</code>
            </div>
          )}

          {backup.notes && (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Notes</p>
              <p className="text-sm">{backup.notes}</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
