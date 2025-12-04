import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BackupList } from '../components/BackupList';
import { BackupSchedules } from '../components/BackupSchedules';
import { BackupSettings } from '../components/BackupSettings';
import { RestoreHistory } from '../components/RestoreHistory';
import { CreateBackupDialog } from '../components/CreateBackupDialog';
import { useBackup } from '../contexts/BackupContext';
import { Database, Calendar, Settings, History, Plus, HardDrive, Clock, Shield } from 'lucide-react';

export const BackupsPage = () => {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const { backups, schedules, settings } = useBackup();

  const completedBackups = backups.filter(b => b.status === 'completed').length;
  const activeSchedules = schedules.filter(s => s.enabled).length;
  const totalSize = backups.reduce((acc, b) => {
    const match = b.size.match(/[\d.]+/);
    return acc + (match ? parseFloat(match[0]) : 0);
  }, 0);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Database className="h-8 w-8" />
            Backup Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage system backups, schedules, and restore operations
          </p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Backup
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/10 rounded-full">
                <HardDrive className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Backups</p>
                <p className="text-2xl font-bold">{completedBackups}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500/10 rounded-full">
                <Clock className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Schedules</p>
                <p className="text-2xl font-bold">{activeSchedules}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500/10 rounded-full">
                <Database className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Size</p>
                <p className="text-2xl font-bold">{totalSize.toFixed(1)} GB</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-500/10 rounded-full">
                <Shield className="h-6 w-6 text-yellow-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Encryption</p>
                <p className="text-2xl font-bold">{settings.encryptionEnabled ? 'On' : 'Off'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="backups" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="backups" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            <span className="hidden sm:inline">Backups</span>
          </TabsTrigger>
          <TabsTrigger value="schedules" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span className="hidden sm:inline">Schedules</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">Restore History</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Settings</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="backups">
          <BackupList />
        </TabsContent>

        <TabsContent value="schedules">
          <BackupSchedules />
        </TabsContent>

        <TabsContent value="history">
          <RestoreHistory />
        </TabsContent>

        <TabsContent value="settings">
          <BackupSettings />
        </TabsContent>
      </Tabs>

      <CreateBackupDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />
    </div>
  );
};
