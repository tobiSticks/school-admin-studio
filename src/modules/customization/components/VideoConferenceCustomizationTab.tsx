import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { Video, Monitor, Lock } from "lucide-react";

export const VideoConferenceCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const vc = customization.videoConference;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            General Settings
          </CardTitle>
          <CardDescription>Meeting configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="default-duration">Default Duration (minutes)</Label>
            <Input
              id="default-duration"
              type="number"
              min={15}
              max={480}
              value={vc.general.defaultDuration}
              onChange={(e) => updateCustomization('videoConference', { general: { defaultDuration: parseInt(e.target.value) || 60 } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max-participants">Max Participants</Label>
            <Input
              id="max-participants"
              type="number"
              min={2}
              max={500}
              value={vc.general.maxParticipants}
              onChange={(e) => updateCustomization('videoConference', { general: { maxParticipants: parseInt(e.target.value) || 100 } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="waiting-room">Waiting Room</Label>
            <Switch
              id="waiting-room"
              checked={vc.general.waitingRoomEnabled}
              onCheckedChange={(v) => updateCustomization('videoConference', { general: { waitingRoomEnabled: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="recording">Enable Recording</Label>
            <Switch
              id="recording"
              checked={vc.general.recordingEnabled}
              onCheckedChange={(v) => updateCustomization('videoConference', { general: { recordingEnabled: v } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            Display Settings
          </CardTitle>
          <CardDescription>Video display options</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Default Layout</Label>
            <Select
              value={vc.display.layout}
              onValueChange={(v: 'grid' | 'speaker' | 'sidebar') => updateCustomization('videoConference', { display: { layout: v } })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="grid">Grid View</SelectItem>
                <SelectItem value="speaker">Speaker View</SelectItem>
                <SelectItem value="sidebar">Sidebar View</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-names">Show Participant Names</Label>
            <Switch
              id="show-names"
              checked={vc.display.showParticipantNames}
              onCheckedChange={(v) => updateCustomization('videoConference', { display: { showParticipantNames: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="virtual-bg">Virtual Backgrounds</Label>
            <Switch
              id="virtual-bg"
              checked={vc.display.virtualBackgrounds}
              onCheckedChange={(v) => updateCustomization('videoConference', { display: { virtualBackgrounds: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="low-bandwidth">Low Bandwidth Mode</Label>
            <Switch
              id="low-bandwidth"
              checked={vc.display.lowBandwidthMode}
              onCheckedChange={(v) => updateCustomization('videoConference', { display: { lowBandwidthMode: v } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Permissions
          </CardTitle>
          <CardDescription>Meeting permissions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="mute-entry">Mute on Entry</Label>
            <Switch
              id="mute-entry"
              checked={vc.permissions.muteOnEntry}
              onCheckedChange={(v) => updateCustomization('videoConference', { permissions: { muteOnEntry: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="host-only-screen">Host Only Screen Share</Label>
            <Switch
              id="host-only-screen"
              checked={vc.permissions.hostOnlyScreen}
              onCheckedChange={(v) => updateCustomization('videoConference', { permissions: { hostOnlyScreen: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="participant-video">Allow Participant Video</Label>
            <Switch
              id="participant-video"
              checked={vc.permissions.participantVideo}
              onCheckedChange={(v) => updateCustomization('videoConference', { permissions: { participantVideo: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="participant-audio">Allow Participant Audio</Label>
            <Switch
              id="participant-audio"
              checked={vc.permissions.participantAudio}
              onCheckedChange={(v) => updateCustomization('videoConference', { permissions: { participantAudio: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="chat-enabled">Enable Chat</Label>
            <Switch
              id="chat-enabled"
              checked={vc.permissions.chatEnabled}
              onCheckedChange={(v) => updateCustomization('videoConference', { permissions: { chatEnabled: v } })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
