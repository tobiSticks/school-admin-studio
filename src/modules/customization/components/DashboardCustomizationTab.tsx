import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { LayoutGrid, Palette, Monitor, RefreshCw } from "lucide-react";

export const DashboardCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const { dashboard } = customization;

  const widgets = [
    { key: 'statistics' as const, label: 'Statistics', description: 'Key performance metrics' },
    { key: 'recentActivity' as const, label: 'Recent Activity', description: 'Latest system activities' },
    { key: 'quickActions' as const, label: 'Quick Actions', description: 'Frequently used shortcuts' },
    { key: 'calendar' as const, label: 'Calendar', description: 'Events and schedules' },
    { key: 'announcements' as const, label: 'Announcements', description: 'Latest announcements' },
    { key: 'attendance' as const, label: 'Attendance', description: 'Attendance overview' },
    { key: 'finance' as const, label: 'Finance', description: 'Financial summary' },
    { key: 'notifications' as const, label: 'Notifications', description: 'System notifications' },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LayoutGrid className="h-5 w-5" />
            Layout & Display
          </CardTitle>
          <CardDescription>Configure dashboard layout preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Layout Style</Label>
              <Select
                value={dashboard.layout}
                onValueChange={(v: 'grid' | 'list' | 'compact') => 
                  updateCustomization('dashboard', { layout: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="grid">Grid Layout</SelectItem>
                  <SelectItem value="list">List Layout</SelectItem>
                  <SelectItem value="compact">Compact Layout</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="refreshInterval">Auto Refresh (seconds)</Label>
              <Input
                id="refreshInterval"
                type="number"
                min={0}
                max={300}
                value={dashboard.autoRefreshInterval}
                onChange={(e) => updateCustomization('dashboard', { autoRefreshInterval: Number(e.target.value) })}
              />
              <p className="text-xs text-muted-foreground">Set to 0 to disable</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Compact Mode</Label>
              <p className="text-sm text-muted-foreground">Use smaller cards and reduced spacing</p>
            </div>
            <Switch
              checked={dashboard.compactMode}
              onCheckedChange={(checked) => updateCustomization('dashboard', { compactMode: checked })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Welcome Message</Label>
              <p className="text-sm text-muted-foreground">Show personalized greeting on dashboard</p>
            </div>
            <Switch
              checked={dashboard.showWelcomeMessage}
              onCheckedChange={(checked) => updateCustomization('dashboard', { showWelcomeMessage: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Theme & Appearance
          </CardTitle>
          <CardDescription>Customize visual appearance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Theme Mode</Label>
              <Select
                value={dashboard.theme}
                onValueChange={(v: 'system' | 'light' | 'dark') => 
                  updateCustomization('dashboard', { theme: v })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="system">System Default</SelectItem>
                  <SelectItem value="light">Light Mode</SelectItem>
                  <SelectItem value="dark">Dark Mode</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="accentColor">Accent Color</Label>
              <div className="flex gap-2">
                <Input
                  id="accentColor"
                  type="color"
                  value={dashboard.accentColor}
                  onChange={(e) => updateCustomization('dashboard', { accentColor: e.target.value })}
                  className="w-12 h-10 p-1 cursor-pointer"
                />
                <Input
                  type="text"
                  value={dashboard.accentColor}
                  onChange={(e) => updateCustomization('dashboard', { accentColor: e.target.value })}
                  className="flex-1"
                  placeholder="#3b82f6"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            Widget Visibility
          </CardTitle>
          <CardDescription>Choose which widgets to display on the dashboard</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {widgets.map((widget) => (
              <div key={widget.key} className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                <div className="space-y-0.5">
                  <Label className="text-sm font-medium">{widget.label}</Label>
                  <p className="text-xs text-muted-foreground">{widget.description}</p>
                </div>
                <Switch
                  checked={dashboard.widgetsVisible[widget.key]}
                  onCheckedChange={(checked) => 
                    updateCustomization('dashboard', { 
                      widgetsVisible: { [widget.key]: checked } 
                    })
                  }
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
