import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "../contexts/SettingsContext";
import { Shield, Key, Database, Lock } from "lucide-react";

export const SecuritySettingsTab = () => {
  const { settings, updateSettings } = useSettings();
  const { security } = settings;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            Authentication Settings
          </CardTitle>
          <CardDescription>Configure login and session security</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
              <Input
                id="sessionTimeout"
                type="number"
                min={5}
                max={480}
                value={security.sessionTimeout}
                onChange={(e) => updateSettings('security', { sessionTimeout: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
              <Input
                id="maxLoginAttempts"
                type="number"
                min={3}
                max={10}
                value={security.maxLoginAttempts}
                onChange={(e) => updateSettings('security', { maxLoginAttempts: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">
                Require 2FA for all admin accounts
              </p>
            </div>
            <Switch
              checked={security.twoFactorEnabled}
              onCheckedChange={(checked) => updateSettings('security', { twoFactorEnabled: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Password Policy
          </CardTitle>
          <CardDescription>Configure password requirements</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="passwordMinLength">Minimum Password Length</Label>
            <Input
              id="passwordMinLength"
              type="number"
              min={6}
              max={32}
              value={security.passwordMinLength}
              onChange={(e) => updateSettings('security', { passwordMinLength: Number(e.target.value) })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Special Characters</Label>
              <p className="text-sm text-muted-foreground">
                Passwords must include special characters
              </p>
            </div>
            <Switch
              checked={security.requireSpecialChars}
              onCheckedChange={(checked) => updateSettings('security', { requireSpecialChars: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Backup & Data
          </CardTitle>
          <CardDescription>Configure backup and data retention</CardDescription>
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
              checked={security.autoBackupEnabled}
              onCheckedChange={(checked) => updateSettings('security', { autoBackupEnabled: checked })}
            />
          </div>

          {security.autoBackupEnabled && (
            <div className="space-y-2">
              <Label htmlFor="backupFrequency">Backup Frequency</Label>
              <Select
                value={security.backupFrequency}
                onValueChange={(value: 'daily' | 'weekly' | 'monthly') => 
                  updateSettings('security', { backupFrequency: value })
                }
              >
                <SelectTrigger id="backupFrequency">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cctvRetention">CCTV Retention (days)</Label>
              <Input
                id="cctvRetention"
                type="number"
                min={7}
                value={security.cctvRetentionDays}
                onChange={(e) => updateSettings('security', { cctvRetentionDays: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Data Encryption
              </Label>
              <p className="text-sm text-muted-foreground">
                Encrypt sensitive data at rest
              </p>
            </div>
            <Switch
              checked={security.dataEncryption}
              onCheckedChange={(checked) => updateSettings('security', { dataEncryption: checked })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
