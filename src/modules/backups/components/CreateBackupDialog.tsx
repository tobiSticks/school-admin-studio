import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useBackup } from '../contexts/BackupContext';
import { AVAILABLE_MODULES } from '../types';
import { useToast } from '@/hooks/use-toast';
import { HardDrive, Loader2 } from 'lucide-react';

interface CreateBackupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateBackupDialog = ({ open, onOpenChange }: CreateBackupDialogProps) => {
  const { createBackup, isBackingUp, currentProgress } = useBackup();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [type, setType] = useState<'full' | 'incremental' | 'differential'>('full');
  const [selectedModules, setSelectedModules] = useState<string[]>([]);

  const handleModuleToggle = (moduleId: string) => {
    setSelectedModules(prev => 
      prev.includes(moduleId) 
        ? prev.filter(m => m !== moduleId)
        : [...prev, moduleId]
    );
  };

  const selectAllModules = () => {
    setSelectedModules(AVAILABLE_MODULES.map(m => m.id));
  };

  const handleCreate = async () => {
    if (selectedModules.length === 0) {
      toast({
        title: "No modules selected",
        description: "Please select at least one module to backup.",
        variant: "destructive",
      });
      return;
    }

    await createBackup(selectedModules, type, name || undefined);
    toast({
      title: "Backup completed",
      description: "Your backup has been created successfully.",
    });
    onOpenChange(false);
    setName('');
    setSelectedModules([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Create New Backup
          </DialogTitle>
          <DialogDescription>
            Select modules and backup type to create a new backup
          </DialogDescription>
        </DialogHeader>

        {isBackingUp ? (
          <div className="space-y-4 py-4">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              <p className="mt-2 text-sm text-muted-foreground">Creating backup...</p>
            </div>
            <Progress value={currentProgress} className="w-full" />
            <p className="text-center text-sm font-medium">{currentProgress}%</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Backup Name (Optional)</Label>
              <Input
                id="name"
                placeholder="Enter backup name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Backup Type</Label>
              <Select value={type} onValueChange={(v: typeof type) => setType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full">Full Backup</SelectItem>
                  <SelectItem value="incremental">Incremental</SelectItem>
                  <SelectItem value="differential">Differential</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Select Modules</Label>
                <Button variant="link" size="sm" onClick={selectAllModules}>
                  Select All
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border rounded-md">
                {AVAILABLE_MODULES.map((module) => (
                  <div key={module.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={module.id}
                      checked={selectedModules.includes(module.id)}
                      onCheckedChange={() => handleModuleToggle(module.id)}
                    />
                    <label
                      htmlFor={module.id}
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
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isBackingUp}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={isBackingUp || selectedModules.length === 0}>
            {isBackingUp ? 'Creating...' : 'Create Backup'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
