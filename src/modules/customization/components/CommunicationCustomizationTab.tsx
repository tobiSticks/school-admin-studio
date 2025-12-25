import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { Megaphone, MessageSquare, Bell, MessagesSquare, Users } from "lucide-react";

export const CommunicationCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const { communication } = customization;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Megaphone className="h-5 w-5" />
            Announcements
          </CardTitle>
          <CardDescription>Configure announcement preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Default Expiry (days)</Label>
            <Input
              type="number"
              min={1}
              max={365}
              value={communication.announcements.defaultExpiry}
              onChange={(e) => updateCustomization('communication', { announcements: { defaultExpiry: Number(e.target.value) } })}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Author</Label>
              <Switch
                checked={communication.announcements.showAuthor}
                onCheckedChange={(checked) => updateCustomization('communication', { announcements: { showAuthor: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Allow Comments</Label>
              <Switch
                checked={communication.announcements.allowComments}
                onCheckedChange={(checked) => updateCustomization('communication', { announcements: { allowComments: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Pin Important</Label>
              <Switch
                checked={communication.announcements.pinImportant}
                onCheckedChange={(checked) => updateCustomization('communication', { announcements: { pinImportant: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            SMS Settings
          </CardTitle>
          <CardDescription>Configure SMS notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Sender Name</Label>
              <Input
                value={communication.sms.senderName}
                onChange={(e) => updateCustomization('communication', { sms: { senderName: e.target.value } })}
                maxLength={11}
                placeholder="School"
              />
            </div>
            <div className="space-y-2">
              <Label>Character Limit</Label>
              <Input
                type="number"
                min={100}
                max={500}
                value={communication.sms.characterLimit}
                onChange={(e) => updateCustomization('communication', { sms: { characterLimit: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Enable Templates</Label>
              <Switch
                checked={communication.sms.templateEnabled}
                onCheckedChange={(checked) => updateCustomization('communication', { sms: { templateEnabled: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Schedule Enabled</Label>
              <Switch
                checked={communication.sms.scheduleEnabled}
                onCheckedChange={(checked) => updateCustomization('communication', { sms: { scheduleEnabled: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Delivery Reports</Label>
              <Switch
                checked={communication.sms.deliveryReports}
                onCheckedChange={(checked) => updateCustomization('communication', { sms: { deliveryReports: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Settings
          </CardTitle>
          <CardDescription>Configure notification delivery preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Digest Frequency</Label>
              <Select
                value={communication.notifications.digestFrequency}
                onValueChange={(v: 'instant' | 'hourly' | 'daily') => 
                  updateCustomization('communication', { notifications: { digestFrequency: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="instant">Instant</SelectItem>
                  <SelectItem value="hourly">Hourly Digest</SelectItem>
                  <SelectItem value="daily">Daily Digest</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Quiet Hours Start</Label>
              <Input
                type="time"
                value={communication.notifications.quietHoursStart}
                onChange={(e) => updateCustomization('communication', { notifications: { quietHoursStart: e.target.value } })}
              />
            </div>
            <div className="space-y-2">
              <Label>Quiet Hours End</Label>
              <Input
                type="time"
                value={communication.notifications.quietHoursEnd}
                onChange={(e) => updateCustomization('communication', { notifications: { quietHoursEnd: e.target.value } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Email</Label>
              <Switch
                checked={communication.notifications.emailEnabled}
                onCheckedChange={(checked) => updateCustomization('communication', { notifications: { emailEnabled: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Push</Label>
              <Switch
                checked={communication.notifications.pushEnabled}
                onCheckedChange={(checked) => updateCustomization('communication', { notifications: { pushEnabled: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>In-App</Label>
              <Switch
                checked={communication.notifications.inAppEnabled}
                onCheckedChange={(checked) => updateCustomization('communication', { notifications: { inAppEnabled: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessagesSquare className="h-5 w-5" />
            Chat Settings
          </CardTitle>
          <CardDescription>Configure in-app chat preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Max File Size (MB)</Label>
              <Input
                type="number"
                min={1}
                max={100}
                value={communication.chat.maxFileSize}
                onChange={(e) => updateCustomization('communication', { chat: { maxFileSize: Number(e.target.value) } })}
              />
            </div>
            <div className="space-y-2">
              <Label>Message Retention (days)</Label>
              <Input
                type="number"
                min={30}
                max={3650}
                value={communication.chat.messageRetention}
                onChange={(e) => updateCustomization('communication', { chat: { messageRetention: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Group Chat</Label>
              <Switch
                checked={communication.chat.groupChatEnabled}
                onCheckedChange={(checked) => updateCustomization('communication', { chat: { groupChatEnabled: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>File Sharing</Label>
              <Switch
                checked={communication.chat.fileSharing}
                onCheckedChange={(checked) => updateCustomization('communication', { chat: { fileSharing: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Typing Indicator</Label>
              <Switch
                checked={communication.chat.typingIndicator}
                onCheckedChange={(checked) => updateCustomization('communication', { chat: { typingIndicator: checked } })}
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
          <CardDescription>Configure portal access permissions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label className="text-base font-medium">Parent Portal</Label>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>View Grades</Label>
                <Switch
                  checked={communication.portals.parentAccess.viewGrades}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { parentAccess: { viewGrades: checked } } })}
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>View Attendance</Label>
                <Switch
                  checked={communication.portals.parentAccess.viewAttendance}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { parentAccess: { viewAttendance: checked } } })}
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>View Fees</Label>
                <Switch
                  checked={communication.portals.parentAccess.viewFees}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { parentAccess: { viewFees: checked } } })}
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>Messaging</Label>
                <Switch
                  checked={communication.portals.parentAccess.messagingEnabled}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { parentAccess: { messagingEnabled: checked } } })}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-medium">Student Portal</Label>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>View Grades</Label>
                <Switch
                  checked={communication.portals.studentAccess.viewGrades}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { studentAccess: { viewGrades: checked } } })}
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>View Timetable</Label>
                <Switch
                  checked={communication.portals.studentAccess.viewTimetable}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { studentAccess: { viewTimetable: checked } } })}
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>View Assignments</Label>
                <Switch
                  checked={communication.portals.studentAccess.viewAssignments}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { studentAccess: { viewAssignments: checked } } })}
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>View Library</Label>
                <Switch
                  checked={communication.portals.studentAccess.viewLibrary}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { studentAccess: { viewLibrary: checked } } })}
                />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-base font-medium">Teacher Portal</Label>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>Enter Grades</Label>
                <Switch
                  checked={communication.portals.teacherAccess.enterGrades}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { teacherAccess: { enterGrades: checked } } })}
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>Mark Attendance</Label>
                <Switch
                  checked={communication.portals.teacherAccess.markAttendance}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { teacherAccess: { markAttendance: checked } } })}
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>Create Assignments</Label>
                <Switch
                  checked={communication.portals.teacherAccess.createAssignments}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { teacherAccess: { createAssignments: checked } } })}
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <Label>View Reports</Label>
                <Switch
                  checked={communication.portals.teacherAccess.viewReports}
                  onCheckedChange={(checked) => updateCustomization('communication', { portals: { teacherAccess: { viewReports: checked } } })}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
