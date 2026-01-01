import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { MapPin, Route, Wallet } from "lucide-react";

export const TransportCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const transport = customization.transport;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            GPS Tracking
          </CardTitle>
          <CardDescription>Real-time vehicle tracking</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="tracking-enabled">Enable Tracking</Label>
            <Switch
              id="tracking-enabled"
              checked={transport.tracking.enabled}
              onCheckedChange={(v) => updateCustomization('transport', { tracking: { enabled: v } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="update-interval">Update Interval (seconds)</Label>
            <Input
              id="update-interval"
              type="number"
              min={5}
              max={300}
              value={transport.tracking.updateInterval}
              onChange={(e) => updateCustomization('transport', { tracking: { updateInterval: parseInt(e.target.value) || 30 } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-eta">Show ETA</Label>
            <Switch
              id="show-eta"
              checked={transport.tracking.showETA}
              onCheckedChange={(v) => updateCustomization('transport', { tracking: { showETA: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="parent-notifications">Parent Notifications</Label>
            <Switch
              id="parent-notifications"
              checked={transport.tracking.parentNotifications}
              onCheckedChange={(v) => updateCustomization('transport', { tracking: { parentNotifications: v } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Route className="h-5 w-5" />
            Route Settings
          </CardTitle>
          <CardDescription>Route optimization options</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="optimization">Route Optimization</Label>
            <Switch
              id="optimization"
              checked={transport.routes.optimizationEnabled}
              onCheckedChange={(v) => updateCustomization('transport', { routes: { optimizationEnabled: v } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max-stops">Max Stops Per Route</Label>
            <Input
              id="max-stops"
              type="number"
              min={5}
              max={50}
              value={transport.routes.maxStopsPerRoute}
              onChange={(e) => updateCustomization('transport', { routes: { maxStopsPerRoute: parseInt(e.target.value) || 20 } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buffer-time">Buffer Time (minutes)</Label>
            <Input
              id="buffer-time"
              type="number"
              min={0}
              max={30}
              value={transport.routes.bufferTime}
              onChange={(e) => updateCustomization('transport', { routes: { bufferTime: parseInt(e.target.value) || 5 } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-map">Show Map</Label>
            <Switch
              id="show-map"
              checked={transport.routes.showMap}
              onCheckedChange={(v) => updateCustomization('transport', { routes: { showMap: v } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Transport Fees
          </CardTitle>
          <CardDescription>Billing configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Billing Cycle</Label>
            <Select
              value={transport.fees.billingCycle}
              onValueChange={(v: 'monthly' | 'termly' | 'yearly') => updateCustomization('transport', { fees: { billingCycle: v } })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="termly">Termly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="pro-rata">Pro-Rata Billing</Label>
            <Switch
              id="pro-rata"
              checked={transport.fees.proRataEnabled}
              onCheckedChange={(v) => updateCustomization('transport', { fees: { proRataEnabled: v } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="late-fee">Late Fee (%)</Label>
            <Input
              id="late-fee"
              type="number"
              min={0}
              max={50}
              value={transport.fees.lateFeePercentage}
              onChange={(e) => updateCustomization('transport', { fees: { lateFeePercentage: parseFloat(e.target.value) || 0 } })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
