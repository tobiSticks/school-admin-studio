import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBackup } from '../contexts/BackupContext';
import { Settings, Shield, Bell, HardDrive } from 'lucide-react';

export const BackupSettings = () => {
  const { settings, updateSettings } = useBackup();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            General Settings
          </CardTitle>
          <CardDescription>Configure default backup behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Automatic Backups</Label>
              <p className="text-sm text-muted-foreground">
                Enable scheduled automatic backups
              </p>
            </div>
            <Switch
              checked={settings.autoBackupEnabled}
              onCheckedChange={(checked) => updateSettings({ autoBackupEnabled: checked })}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="retention">Default Retention (days)</Label>
              <Input
                id="retention"
                type="number"
                min={1}
                value={settings.defaultRetentionDays}
                onChange={(e) => updateSettings({ defaultRetentionDays: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxBackups">Maximum Backups</Label>
              <Input
                id="maxBackups"
                type="number"
                min={5}
                value={settings.maxBackups}
                onChange={(e) => updateSettings({ maxBackups: Number(e.target.value) })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Security
          </CardTitle>
          <CardDescription>Backup security options</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Compression</Label>
              <p className="text-sm text-muted-foreground">
                Compress backups to save storage space
              </p>
            </div>
            <Switch
              checked={settings.compressionEnabled}
              onCheckedChange={(checked) => updateSettings({ compressionEnabled: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Encryption</Label>
              <p className="text-sm text-muted-foreground">
                Encrypt backups for additional security
              </p>
            </div>
            <Switch
              checked={settings.encryptionEnabled}
              onCheckedChange={(checked) => updateSettings({ encryptionEnabled: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Storage
          </CardTitle>
          <CardDescription>Backup storage location</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Storage Location</Label>
            <Select 
              value={settings.storageLocation} 
              onValueChange={(v: 'local' | 'cloud') => updateSettings({ storageLocation: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="local">Local Storage</SelectItem>
                <SelectItem value="cloud">Cloud Storage</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
          <CardDescription>Backup notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Notify on Complete</Label>
              <p className="text-sm text-muted-foreground">
                Send notification when backup completes
              </p>
            </div>
            <Switch
              checked={settings.notifyOnComplete}
              onCheckedChange={(checked) => updateSettings({ notifyOnComplete: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Notify on Failure</Label>
              <p className="text-sm text-muted-foreground">
                Send notification when backup fails
              </p>
            </div>
            <Switch
              checked={settings.notifyOnFailure}
              onCheckedChange={(checked) => updateSettings({ notifyOnFailure: checked })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
