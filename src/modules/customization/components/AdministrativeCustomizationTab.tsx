import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { UserPlus, ClipboardCheck, Users, ListFilter } from "lucide-react";

export const AdministrativeCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const { administrative } = customization;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Enrollment Settings
          </CardTitle>
          <CardDescription>Configure student enrollment preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>ID Prefix</Label>
              <Input
                value={administrative.enrollment.idPrefix}
                onChange={(e) => updateCustomization('administrative', { enrollment: { idPrefix: e.target.value } })}
                placeholder="STU"
                maxLength={10}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto Generate ID</Label>
              <p className="text-sm text-muted-foreground">Automatically generate student IDs</p>
            </div>
            <Switch
              checked={administrative.enrollment.autoGenerateId}
              onCheckedChange={(checked) => updateCustomization('administrative', { enrollment: { autoGenerateId: checked } })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Photo Required</Label>
              <p className="text-sm text-muted-foreground">Require photo upload during enrollment</p>
            </div>
            <Switch
              checked={administrative.enrollment.photoRequired}
              onCheckedChange={(checked) => updateCustomization('administrative', { enrollment: { photoRequired: checked } })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Document Upload</Label>
              <p className="text-sm text-muted-foreground">Allow document uploads during enrollment</p>
            </div>
            <Switch
              checked={administrative.enrollment.documentUploadEnabled}
              onCheckedChange={(checked) => updateCustomization('administrative', { enrollment: { documentUploadEnabled: checked } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5" />
            Attendance Settings
          </CardTitle>
          <CardDescription>Configure attendance tracking preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Marking Method</Label>
              <Select
                value={administrative.attendance.markingMethod}
                onValueChange={(v: 'manual' | 'biometric' | 'qrcode' | 'rfid') => 
                  updateCustomization('administrative', { attendance: { markingMethod: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual</SelectItem>
                  <SelectItem value="biometric">Biometric</SelectItem>
                  <SelectItem value="qrcode">QR Code</SelectItem>
                  <SelectItem value="rfid">RFID Card</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Late Threshold (minutes)</Label>
              <Input
                type="number"
                min={1}
                max={60}
                value={administrative.attendance.lateThreshold}
                onChange={(e) => updateCustomization('administrative', { attendance: { lateThreshold: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Absent Notification</Label>
              <Switch
                checked={administrative.attendance.absentNotification}
                onCheckedChange={(checked) => updateCustomization('administrative', { attendance: { absentNotification: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Parent Notification</Label>
              <Switch
                checked={administrative.attendance.parentNotification}
                onCheckedChange={(checked) => updateCustomization('administrative', { attendance: { parentNotification: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Weekly Reports</Label>
              <Switch
                checked={administrative.attendance.weeklyReports}
                onCheckedChange={(checked) => updateCustomization('administrative', { attendance: { weeklyReports: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Staff Settings
          </CardTitle>
          <CardDescription>Configure staff management preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Leave Approval Flow</Label>
            <Select
              value={administrative.staff.leaveApprovalFlow}
              onValueChange={(v: 'single' | 'multi-level') => 
                updateCustomization('administrative', { staff: { leaveApprovalFlow: v } })
              }
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="single">Single Approver</SelectItem>
                <SelectItem value="multi-level">Multi-Level Approval</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Department</Label>
              <Switch
                checked={administrative.staff.showDepartment}
                onCheckedChange={(checked) => updateCustomization('administrative', { staff: { showDepartment: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Designation</Label>
              <Switch
                checked={administrative.staff.showDesignation}
                onCheckedChange={(checked) => updateCustomization('administrative', { staff: { showDesignation: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Salary</Label>
              <Switch
                checked={administrative.staff.showSalary}
                onCheckedChange={(checked) => updateCustomization('administrative', { staff: { showSalary: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Self Service Portal</Label>
              <Switch
                checked={administrative.staff.enableSelfService}
                onCheckedChange={(checked) => updateCustomization('administrative', { staff: { enableSelfService: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListFilter className="h-5 w-5" />
            Student List Settings
          </CardTitle>
          <CardDescription>Configure student list display preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Default View</Label>
            <Select
              value={administrative.students.defaultListView}
              onValueChange={(v: 'table' | 'cards' | 'compact') => 
                updateCustomization('administrative', { students: { defaultListView: v } })
              }
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="table">Table View</SelectItem>
                <SelectItem value="cards">Card View</SelectItem>
                <SelectItem value="compact">Compact View</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Photo</Label>
              <Switch
                checked={administrative.students.showPhoto}
                onCheckedChange={(checked) => updateCustomization('administrative', { students: { showPhoto: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Contact</Label>
              <Switch
                checked={administrative.students.showContact}
                onCheckedChange={(checked) => updateCustomization('administrative', { students: { showContact: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Parent Info</Label>
              <Switch
                checked={administrative.students.showParentInfo}
                onCheckedChange={(checked) => updateCustomization('administrative', { students: { showParentInfo: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
