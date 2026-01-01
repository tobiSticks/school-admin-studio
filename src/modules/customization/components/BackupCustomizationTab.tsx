import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { Clock, HardDrive, Bell, Database } from "lucide-react";

export const BackupCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const backup = customization.backup;

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Schedule Settings
          </CardTitle>
          <CardDescription>Automatic backup configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="auto-backup">Auto Backup</Label>
            <Switch
              id="auto-backup"
              checked={backup.schedule.autoBackup}
              onCheckedChange={(v) => updateCustomization('backup', { schedule: { autoBackup: v } })}
            />
          </div>
          <div className="space-y-2">
            <Label>Frequency</Label>
            <Select
              value={backup.schedule.frequency}
              onValueChange={(v: 'hourly' | 'daily' | 'weekly' | 'monthly') => updateCustomization('backup', { schedule: { frequency: v } })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="hourly">Hourly</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="backup-time">Backup Time</Label>
            <Input
              id="backup-time"
              type="time"
              value={backup.schedule.time}
              onChange={(e) => updateCustomization('backup', { schedule: { time: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="retention">Retention (days)</Label>
            <Input
              id="retention"
              type="number"
              min={1}
              max={365}
              value={backup.schedule.retentionDays}
              onChange={(e) => updateCustomization('backup', { schedule: { retentionDays: parseInt(e.target.value) || 30 } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="h-5 w-5" />
            Storage Settings
          </CardTitle>
          <CardDescription>Backup storage configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Storage Location</Label>
            <Select
              value={backup.storage.location}
              onValueChange={(v: 'local' | 'cloud' | 'both') => updateCustomization('backup', { storage: { location: v } })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="local">Local Only</SelectItem>
                <SelectItem value="cloud">Cloud Only</SelectItem>
                <SelectItem value="both">Local & Cloud</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="compression">Enable Compression</Label>
            <Switch
              id="compression"
              checked={backup.storage.compression}
              onCheckedChange={(v) => updateCustomization('backup', { storage: { compression: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="encryption">Enable Encryption</Label>
            <Switch
              id="encryption"
              checked={backup.storage.encryption}
              onCheckedChange={(v) => updateCustomization('backup', { storage: { encryption: v } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max-size">Max Size (GB)</Label>
            <Input
              id="max-size"
              type="number"
              min={1}
              max={1000}
              value={backup.storage.maxSize}
              onChange={(e) => updateCustomization('backup', { storage: { maxSize: parseInt(e.target.value) || 100 } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
          <CardDescription>Backup alert settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="notify-success">Notify on Success</Label>
            <Switch
              id="notify-success"
              checked={backup.notifications.onSuccess}
              onCheckedChange={(v) => updateCustomization('backup', { notifications: { onSuccess: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="notify-failure">Notify on Failure</Label>
            <Switch
              id="notify-failure"
              checked={backup.notifications.onFailure}
              onCheckedChange={(v) => updateCustomization('backup', { notifications: { onFailure: v } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Modules to Backup
          </CardTitle>
          <CardDescription>Select data to include</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="include-students">Students Data</Label>
            <Switch
              id="include-students"
              checked={backup.modules.includeStudents}
              onCheckedChange={(v) => updateCustomization('backup', { modules: { includeStudents: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="include-staff">Staff Data</Label>
            <Switch
              id="include-staff"
              checked={backup.modules.includeStaff}
              onCheckedChange={(v) => updateCustomization('backup', { modules: { includeStaff: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="include-finance">Finance Data</Label>
            <Switch
              id="include-finance"
              checked={backup.modules.includeFinance}
              onCheckedChange={(v) => updateCustomization('backup', { modules: { includeFinance: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="include-academic">Academic Data</Label>
            <Switch
              id="include-academic"
              checked={backup.modules.includeAcademic}
              onCheckedChange={(v) => updateCustomization('backup', { modules: { includeAcademic: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="include-settings">Settings</Label>
            <Switch
              id="include-settings"
              checked={backup.modules.includeSettings}
              onCheckedChange={(v) => updateCustomization('backup', { modules: { includeSettings: v } })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
