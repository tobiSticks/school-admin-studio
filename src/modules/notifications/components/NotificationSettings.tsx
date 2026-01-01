import React from 'react';
import { Bell, Mail, MessageSquare, Volume2, Monitor, Moon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { NotificationPreferences, NotificationType } from '../types';

interface NotificationSettingsProps {
  preferences: NotificationPreferences;
  onUpdate: (preferences: Partial<NotificationPreferences>) => void;
}

const categoryLabels: Record<NotificationType, string> = {
  academic: 'Academic',
  finance: 'Finance',
  attendance: 'Attendance',
  communication: 'Communication',
  system: 'System',
  announcement: 'Announcements',
  assignment: 'Assignments',
  exam: 'Exams',
  fee: 'Fee Payments',
  event: 'Events',
};

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  preferences,
  onUpdate,
}) => {
  const updateCategoryPreference = (
    category: NotificationType,
    channel: 'email' | 'sms' | 'push',
    value: boolean
  ) => {
    onUpdate({
      categoryPreferences: {
        ...preferences.categoryPreferences,
        [category]: {
          ...preferences.categoryPreferences[category],
          [channel]: value,
        },
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-5 h-5" />
            General Notification Settings
          </CardTitle>
          <CardDescription>Configure how you receive notifications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label>Email Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                </div>
              </div>
              <Switch
                checked={preferences.emailEnabled}
                onCheckedChange={(checked) => onUpdate({ emailEnabled: checked })}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label>SMS Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive notifications via SMS</p>
                </div>
              </div>
              <Switch
                checked={preferences.smsEnabled}
                onCheckedChange={(checked) => onUpdate({ smsEnabled: checked })}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bell className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label>Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive browser push notifications</p>
                </div>
              </div>
              <Switch
                checked={preferences.pushEnabled}
                onCheckedChange={(checked) => onUpdate({ pushEnabled: checked })}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Volume2 className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label>Sound Notifications</Label>
                  <p className="text-sm text-muted-foreground">Play sound for new notifications</p>
                </div>
              </div>
              <Switch
                checked={preferences.soundEnabled}
                onCheckedChange={(checked) => onUpdate({ soundEnabled: checked })}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Monitor className="w-5 h-5 text-muted-foreground" />
                <div>
                  <Label>Desktop Notifications</Label>
                  <p className="text-sm text-muted-foreground">Show desktop notifications</p>
                </div>
              </div>
              <Switch
                checked={preferences.desktopEnabled}
                onCheckedChange={(checked) => onUpdate({ desktopEnabled: checked })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quiet Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Moon className="w-5 h-5" />
            Quiet Hours
          </CardTitle>
          <CardDescription>Set times when notifications are silenced</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Enable Quiet Hours</Label>
              <p className="text-sm text-muted-foreground">Silence notifications during specified hours</p>
            </div>
            <Switch
              checked={preferences.quietHoursEnabled}
              onCheckedChange={(checked) => onUpdate({ quietHoursEnabled: checked })}
            />
          </div>

          {preferences.quietHoursEnabled && (
            <div className="flex items-center gap-4 mt-4">
              <div className="flex-1">
                <Label htmlFor="quiet-start">Start Time</Label>
                <Input
                  id="quiet-start"
                  type="time"
                  value={preferences.quietHoursStart}
                  onChange={(e) => onUpdate({ quietHoursStart: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div className="flex-1">
                <Label htmlFor="quiet-end">End Time</Label>
                <Input
                  id="quiet-end"
                  type="time"
                  value={preferences.quietHoursEnd}
                  onChange={(e) => onUpdate({ quietHoursEnd: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Category Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Category Preferences</CardTitle>
          <CardDescription>Configure notification channels for each category</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(Object.keys(preferences.categoryPreferences) as NotificationType[]).map((category) => (
              <div key={category} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                <div>
                  <Label className="font-medium">{categoryLabels[category]}</Label>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={preferences.categoryPreferences[category].email}
                      onCheckedChange={(checked) => updateCategoryPreference(category, 'email', checked)}
                      disabled={!preferences.emailEnabled}
                    />
                    <Badge variant="outline" className="text-xs">Email</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={preferences.categoryPreferences[category].sms}
                      onCheckedChange={(checked) => updateCategoryPreference(category, 'sms', checked)}
                      disabled={!preferences.smsEnabled}
                    />
                    <Badge variant="outline" className="text-xs">SMS</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={preferences.categoryPreferences[category].push}
                      onCheckedChange={(checked) => updateCategoryPreference(category, 'push', checked)}
                      disabled={!preferences.pushEnabled}
                    />
                    <Badge variant="outline" className="text-xs">Push</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
