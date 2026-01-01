import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { Bed, ScrollText, Wallet } from "lucide-react";

export const HostelCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const hostel = customization.hostel;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bed className="h-5 w-5" />
            Room Settings
          </CardTitle>
          <CardDescription>Room management options</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="capacity-display">Show Capacity</Label>
            <Switch
              id="capacity-display"
              checked={hostel.rooms.capacityDisplay}
              onCheckedChange={(v) => updateCustomization('hostel', { rooms: { capacityDisplay: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="show-amenities">Show Amenities</Label>
            <Switch
              id="show-amenities"
              checked={hostel.rooms.showAmenities}
              onCheckedChange={(v) => updateCustomization('hostel', { rooms: { showAmenities: v } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="maintenance-alerts">Maintenance Alerts</Label>
            <Switch
              id="maintenance-alerts"
              checked={hostel.rooms.maintenanceAlerts}
              onCheckedChange={(v) => updateCustomization('hostel', { rooms: { maintenanceAlerts: v } })}
            />
          </div>
          <div className="space-y-2">
            <Label>Bed Allocation Method</Label>
            <Select
              value={hostel.rooms.bedAllocationMethod}
              onValueChange={(v: 'manual' | 'auto') => updateCustomization('hostel', { rooms: { bedAllocationMethod: v } })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="manual">Manual</SelectItem>
                <SelectItem value="auto">Automatic</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ScrollText className="h-5 w-5" />
            Hostel Rules
          </CardTitle>
          <CardDescription>Rules and regulations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="curfew-time">Curfew Time</Label>
            <Input
              id="curfew-time"
              type="time"
              value={hostel.rules.curfewTime}
              onChange={(e) => updateCustomization('hostel', { rules: { curfewTime: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="visitor-start">Visitor Hours Start</Label>
            <Input
              id="visitor-start"
              type="time"
              value={hostel.rules.visitorHoursStart}
              onChange={(e) => updateCustomization('hostel', { rules: { visitorHoursStart: e.target.value } })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="visitor-end">Visitor Hours End</Label>
            <Input
              id="visitor-end"
              type="time"
              value={hostel.rules.visitorHoursEnd}
              onChange={(e) => updateCustomization('hostel', { rules: { visitorHoursEnd: e.target.value } })}
            />
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="leave-approval">Leave Approval Required</Label>
            <Switch
              id="leave-approval"
              checked={hostel.rules.leaveApprovalRequired}
              onCheckedChange={(v) => updateCustomization('hostel', { rules: { leaveApprovalRequired: v } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Hostel Fees
          </CardTitle>
          <CardDescription>Billing configuration</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Billing Cycle</Label>
            <Select
              value={hostel.fees.billingCycle}
              onValueChange={(v: 'monthly' | 'termly' | 'yearly') => updateCustomization('hostel', { fees: { billingCycle: v } })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="termly">Termly</SelectItem>
                <SelectItem value="yearly">Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="security-deposit">Security Deposit</Label>
            <Input
              id="security-deposit"
              type="number"
              min={0}
              value={hostel.fees.securityDeposit}
              onChange={(e) => updateCustomization('hostel', { fees: { securityDeposit: parseFloat(e.target.value) || 0 } })}
            />
          </div>
          <div className="space-y-2">
            <Label>Refund Policy</Label>
            <Select
              value={hostel.fees.refundPolicy}
              onValueChange={(v: 'full' | 'partial' | 'none') => updateCustomization('hostel', { fees: { refundPolicy: v } })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="full">Full Refund</SelectItem>
                <SelectItem value="partial">Partial Refund</SelectItem>
                <SelectItem value="none">No Refund</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
