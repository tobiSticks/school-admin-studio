import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useBackup } from '../contexts/BackupContext';
import { BackupRecord, AVAILABLE_MODULES } from '../types';
import { useToast } from '@/hooks/use-toast';
import { RotateCcw, AlertTriangle, Loader2 } from 'lucide-react';

interface RestoreDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  backup: BackupRecord;
}

export const RestoreDialog = ({ open, onOpenChange, backup }: RestoreDialogProps) => {
  const { restoreBackup, isRestoring, currentProgress } = useBackup();
  const { toast } = useToast();
  const [selectedModules, setSelectedModules] = useState<string[]>(backup.modules);

  const handleModuleToggle = (moduleId: string) => {
    setSelectedModules(prev => 
      prev.includes(moduleId) 
        ? prev.filter(m => m !== moduleId)
        : [...prev, moduleId]
    );
  };

  const handleRestore = async () => {
    if (selectedModules.length === 0) {
      toast({
        title: "No modules selected",
        description: "Please select at least one module to restore.",
        variant: "destructive",
      });
      return;
    }

    await restoreBackup(backup.id, selectedModules);
    toast({
      title: "Restore completed",
      description: "Selected modules have been restored successfully.",
    });
    onOpenChange(false);
  };

  const availableModules = AVAILABLE_MODULES.filter(m => backup.modules.includes(m.id));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5" />
            Restore Backup
          </DialogTitle>
          <DialogDescription>
            Restore data from: {backup.name}
          </DialogDescription>
        </DialogHeader>

        {isRestoring ? (
          <div className="space-y-4 py-4">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="mt-2 text-sm text-muted-foreground">Restoring data...</p>
            </div>
            <Progress value={currentProgress} className="w-full" />
            <p className="text-center text-sm font-medium">{currentProgress}%</p>
          </div>
        ) : (
          <div className="space-y-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Warning: Restoring will overwrite current data in selected modules. This action cannot be undone.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label>Select Modules to Restore</Label>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border rounded-md">
                {availableModules.map((module) => (
                  <div key={module.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`restore-${module.id}`}
                      checked={selectedModules.includes(module.id)}
                      onCheckedChange={() => handleModuleToggle(module.id)}
                    />
                    <label
                      htmlFor={`restore-${module.id}`}
                      className="text-sm cursor-pointer"
                    >
                      {module.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isRestoring}>
            Cancel
          </Button>
          <Button 
            onClick={handleRestore} 
            disabled={isRestoring || selectedModules.length === 0}
            variant="destructive"
          >
            {isRestoring ? 'Restoring...' : 'Restore Selected'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
