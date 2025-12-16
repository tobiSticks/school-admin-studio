import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { RefreshCw, ArrowDownToLine, ArrowUpFromLine, CheckCircle, XCircle, AlertTriangle, Clock } from 'lucide-react';
import { format } from 'date-fns';

export function SyncManager() {
  const { syncSettings, syncLogs, isSyncing, syncToLocal, syncToGoogle, syncAll, updateSyncSettings } = useGoogleClassroom();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => !isSyncing && syncToLocal()}>
          <CardContent className="p-6 text-center">
            <ArrowDownToLine className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <h3 className="font-semibold">Import from Google</h3>
            <p className="text-sm text-muted-foreground">Sync assignments to local system</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => !isSyncing && syncToGoogle()}>
          <CardContent className="p-6 text-center">
            <ArrowUpFromLine className="w-8 h-8 mx-auto mb-2 text-green-600" />
            <h3 className="font-semibold">Export to Google</h3>
            <p className="text-sm text-muted-foreground">Push local assignments to Classroom</p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => !isSyncing && syncAll()}>
          <CardContent className="p-6 text-center">
            <RefreshCw className={`w-8 h-8 mx-auto mb-2 text-purple-600 ${isSyncing ? 'animate-spin' : ''}`} />
            <h3 className="font-semibold">Two-Way Sync</h3>
            <p className="text-sm text-muted-foreground">{isSyncing ? 'Syncing...' : 'Full bidirectional sync'}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Sync Settings</CardTitle>
            <CardDescription>Configure automatic synchronization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Auto Sync</Label>
              <Switch checked={syncSettings.autoSync} onCheckedChange={(v) => updateSyncSettings({ autoSync: v })} />
            </div>
            <div className="flex items-center justify-between">
              <Label>Sync Assignments</Label>
              <Switch checked={syncSettings.syncAssignments} onCheckedChange={(v) => updateSyncSettings({ syncAssignments: v })} />
            </div>
            <div className="flex items-center justify-between">
              <Label>Sync Grades</Label>
              <Switch checked={syncSettings.syncGrades} onCheckedChange={(v) => updateSyncSettings({ syncGrades: v })} />
            </div>
            <div className="flex items-center justify-between">
              <Label>Sync Submissions</Label>
              <Switch checked={syncSettings.syncSubmissions} onCheckedChange={(v) => updateSyncSettings({ syncSubmissions: v })} />
            </div>
            <div className="space-y-2">
              <Label>Conflict Resolution</Label>
              <Select value={syncSettings.conflictResolution} onValueChange={(v: any) => updateSyncSettings({ conflictResolution: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ask">Ask Me</SelectItem>
                  <SelectItem value="prefer_local">Prefer Local</SelectItem>
                  <SelectItem value="prefer_google">Prefer Google</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {syncSettings.lastSyncTime && (
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> Last sync: {format(new Date(syncSettings.lastSyncTime), 'MMM d, yyyy h:mm a')}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sync History</CardTitle>
            <CardDescription>Recent synchronization logs</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[250px]">
              <div className="space-y-2">
                {syncLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-2 rounded bg-muted/50">
                    {log.status === 'success' ? <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" /> : 
                     log.status === 'failed' ? <XCircle className="w-4 h-4 text-red-600 mt-0.5" /> :
                     <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{log.message}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(log.timestamp), 'MMM d, h:mm a')}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">{log.direction}</Badge>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
