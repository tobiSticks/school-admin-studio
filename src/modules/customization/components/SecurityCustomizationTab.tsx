import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { Lock, Smartphone, FileSearch, Camera } from "lucide-react";

export const SecurityCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const { security } = customization;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Authentication Settings
          </CardTitle>
          <CardDescription>Configure login and password policies</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Password Policy</Label>
              <Select
                value={security.authentication.passwordPolicy}
                onValueChange={(v: 'basic' | 'moderate' | 'strict') => 
                  updateCustomization('security', { authentication: { passwordPolicy: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="strict">Strict</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Min Password Length</Label>
              <Input
                type="number"
                min={6}
                max={32}
                value={security.authentication.minPasswordLength}
                onChange={(e) => updateCustomization('security', { authentication: { minPasswordLength: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Session Timeout (min)</Label>
              <Input
                type="number"
                min={5}
                max={480}
                value={security.authentication.sessionTimeout}
                onChange={(e) => updateCustomization('security', { authentication: { sessionTimeout: Number(e.target.value) } })}
              />
            </div>
            <div className="space-y-2">
              <Label>Max Login Attempts</Label>
              <Input
                type="number"
                min={3}
                max={10}
                value={security.authentication.maxLoginAttempts}
                onChange={(e) => updateCustomization('security', { authentication: { maxLoginAttempts: Number(e.target.value) } })}
              />
            </div>
            <div className="space-y-2">
              <Label>Lockout Duration (min)</Label>
              <Input
                type="number"
                min={5}
                max={120}
                value={security.authentication.lockoutDuration}
                onChange={(e) => updateCustomization('security', { authentication: { lockoutDuration: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Require Numbers</Label>
              <Switch
                checked={security.authentication.requireNumbers}
                onCheckedChange={(checked) => updateCustomization('security', { authentication: { requireNumbers: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Require Symbols</Label>
              <Switch
                checked={security.authentication.requireSymbols}
                onCheckedChange={(checked) => updateCustomization('security', { authentication: { requireSymbols: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Require Uppercase</Label>
              <Switch
                checked={security.authentication.requireUppercase}
                onCheckedChange={(checked) => updateCustomization('security', { authentication: { requireUppercase: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Two-Factor Authentication
          </CardTitle>
          <CardDescription>Configure 2FA settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable 2FA</Label>
              <p className="text-sm text-muted-foreground">Require two-factor authentication</p>
            </div>
            <Switch
              checked={security.twoFactor.enabled}
              onCheckedChange={(checked) => updateCustomization('security', { twoFactor: { enabled: checked } })}
            />
          </div>

          <div className="space-y-2">
            <Label>2FA Method</Label>
            <Select
              value={security.twoFactor.method}
              onValueChange={(v: 'sms' | 'email' | 'authenticator') => 
                updateCustomization('security', { twoFactor: { method: v } })
              }
              disabled={!security.twoFactor.enabled}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="sms">SMS</SelectItem>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="authenticator">Authenticator App</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSearch className="h-5 w-5" />
            Audit Settings
          </CardTitle>
          <CardDescription>Configure audit logging preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Log Level</Label>
              <Select
                value={security.audit.logLevel}
                onValueChange={(v: 'minimal' | 'standard' | 'detailed') => 
                  updateCustomization('security', { audit: { logLevel: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="minimal">Minimal</SelectItem>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="detailed">Detailed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Retention (days)</Label>
              <Input
                type="number"
                min={30}
                max={3650}
                value={security.audit.retentionDays}
                onChange={(e) => updateCustomization('security', { audit: { retentionDays: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Mask Sensitive Data</Label>
              <Switch
                checked={security.audit.sensitiveDataMasking}
                onCheckedChange={(checked) => updateCustomization('security', { audit: { sensitiveDataMasking: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Enable Export</Label>
              <Switch
                checked={security.audit.exportEnabled}
                onCheckedChange={(checked) => updateCustomization('security', { audit: { exportEnabled: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            CCTV Settings
          </CardTitle>
          <CardDescription>Configure CCTV monitoring preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable CCTV Module</Label>
              <p className="text-sm text-muted-foreground">Access to CCTV monitoring features</p>
            </div>
            <Switch
              checked={security.cctv.enabled}
              onCheckedChange={(checked) => updateCustomization('security', { cctv: { enabled: checked } })}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Retention (days)</Label>
              <Input
                type="number"
                min={7}
                max={365}
                value={security.cctv.retentionDays}
                onChange={(e) => updateCustomization('security', { cctv: { retentionDays: Number(e.target.value) } })}
                disabled={!security.cctv.enabled}
              />
            </div>
            <div className="space-y-2">
              <Label>Recording Quality</Label>
              <Select
                value={security.cctv.recordingQuality}
                onValueChange={(v: 'low' | 'medium' | 'high' | 'ultra') => 
                  updateCustomization('security', { cctv: { recordingQuality: v } })
                }
                disabled={!security.cctv.enabled}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low (480p)</SelectItem>
                  <SelectItem value="medium">Medium (720p)</SelectItem>
                  <SelectItem value="high">High (1080p)</SelectItem>
                  <SelectItem value="ultra">Ultra (4K)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Motion Detection</Label>
              <Switch
                checked={security.cctv.motionDetection}
                onCheckedChange={(checked) => updateCustomization('security', { cctv: { motionDetection: checked } })}
                disabled={!security.cctv.enabled}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Enable Alerts</Label>
              <Switch
                checked={security.cctv.alertsEnabled}
                onCheckedChange={(checked) => updateCustomization('security', { cctv: { alertsEnabled: checked } })}
                disabled={!security.cctv.enabled}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
