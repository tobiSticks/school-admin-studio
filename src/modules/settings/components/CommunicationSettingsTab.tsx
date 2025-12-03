import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "../contexts/SettingsContext";
import { Bell, MessageSquare, Users, Mail } from "lucide-react";

export const CommunicationSettingsTab = () => {
  const { settings, updateSettings } = useSettings();
  const { communication } = settings;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Channels
          </CardTitle>
          <CardDescription>Configure how notifications are delivered</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email Notifications
              </Label>
              <p className="text-sm text-muted-foreground">
                Send notifications via email
              </p>
            </div>
            <Switch
              checked={communication.emailNotifications}
              onCheckedChange={(checked) => updateSettings('communication', { emailNotifications: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>SMS Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Send notifications via SMS
              </p>
            </div>
            <Switch
              checked={communication.smsNotifications}
              onCheckedChange={(checked) => updateSettings('communication', { smsNotifications: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Push Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Send browser push notifications
              </p>
            </div>
            <Switch
              checked={communication.pushNotifications}
              onCheckedChange={(checked) => updateSettings('communication', { pushNotifications: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Messaging Settings
          </CardTitle>
          <CardDescription>Configure chat and messaging features</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Chat System</Label>
              <p className="text-sm text-muted-foreground">
                Allow users to chat with each other
              </p>
            </div>
            <Switch
              checked={communication.chatEnabled}
              onCheckedChange={(checked) => updateSettings('communication', { chatEnabled: checked })}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="announcementExpiry">Announcement Auto-Expiry (days)</Label>
              <Input
                id="announcementExpiry"
                type="number"
                min={1}
                value={communication.announcementAutoExpiry}
                onChange={(e) => updateSettings('communication', { announcementAutoExpiry: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="messageRetention">Message Retention (days)</Label>
              <Input
                id="messageRetention"
                type="number"
                min={30}
                value={communication.messageRetentionDays}
                onChange={(e) => updateSettings('communication', { messageRetentionDays: Number(e.target.value) })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Portal Access
          </CardTitle>
          <CardDescription>Enable or disable user portals</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Parent Portal</Label>
              <p className="text-sm text-muted-foreground">
                Allow parents to access their portal
              </p>
            </div>
            <Switch
              checked={communication.parentPortalEnabled}
              onCheckedChange={(checked) => updateSettings('communication', { parentPortalEnabled: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Student Portal</Label>
              <p className="text-sm text-muted-foreground">
                Allow students to access their portal
              </p>
            </div>
            <Switch
              checked={communication.studentPortalEnabled}
              onCheckedChange={(checked) => updateSettings('communication', { studentPortalEnabled: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Teacher Portal</Label>
              <p className="text-sm text-muted-foreground">
                Allow teachers to access their portal
              </p>
            </div>
            <Switch
              checked={communication.teacherPortalEnabled}
              onCheckedChange={(checked) => updateSettings('communication', { teacherPortalEnabled: checked })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
