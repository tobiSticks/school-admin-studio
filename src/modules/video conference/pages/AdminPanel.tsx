import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  ArrowLeft, 
  UserPlus, 
  Settings, 
  Clock, 
  UserCheck, 
  UserX,
  Trash2,
  Crown
} from 'lucide-react';
import { useStaff, StaffRole, ADMIN_ROLES } from '../contexts/StaffContext';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Developer: Admin Panel Component
// Timestamp: 2025-10-22
// Purpose: Manage staff access to video conferencing system
// Features: Add/remove staff, enable/disable access, view usage logs

const AdminPanel: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { staff, usageLogs, addStaff, updateStaff, deleteStaff } = useStaff();

  const [newStaff, setNewStaff] = useState<{
    name: string;
    email: string;
    department: string;
    role: StaffRole;
    isActive: boolean;
  }>({
    name: '',
    email: '',
    department: '',
    role: 'Staff',
    isActive: true,
  });

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newStaff.name || !newStaff.email) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    addStaff(newStaff);
    
    toast({
      title: "Staff Added",
      description: `${newStaff.name} has been added to the system`,
    });

    setNewStaff({ name: '', email: '', department: '', role: 'Staff', isActive: true });
    
    console.log(`[${new Date().toLocaleString()}] Admin - Added new staff member: ${newStaff.name}`);
  };

  const handleToggleAccess = (staffId: string, currentStatus: boolean) => {
    updateStaff(staffId, { isActive: !currentStatus });
    
    const action = !currentStatus ? 'enabled' : 'disabled';
    const staffMember = staff.find(s => s.id === staffId);
    
    toast({
      title: "Access Updated",
      description: `Access ${action} for ${staffMember?.name}`,
    });

    console.log(`[${new Date().toLocaleString()}] Admin - ${action} access for staff ID: ${staffId}`);
  };

  const handleDeleteStaff = (staffId: string) => {
    const staffMember = staff.find(s => s.id === staffId);
    deleteStaff(staffId);
    
    toast({
      title: "Staff Removed",
      description: `${staffMember?.name} has been removed from the system`,
    });

    console.log(`[${new Date().toLocaleString()}] Admin - Removed staff member: ${staffMember?.name}`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/')}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Admin Panel</h1>
                <p className="text-sm text-muted-foreground">Manage staff access and view activity</p>
              </div>
            </div>
            <Badge variant="secondary" className="px-3 py-1">
              <Settings className="h-4 w-4 mr-1" />
              Administrator
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="staff" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="staff">Staff Members</TabsTrigger>
            <TabsTrigger value="add">Add Staff</TabsTrigger>
            <TabsTrigger value="logs">Usage Logs</TabsTrigger>
          </TabsList>

          {/* Staff Members Tab */}
          <TabsContent value="staff" className="space-y-4">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Staff Members ({staff.length})
              </h2>
              
              <div className="space-y-3">
                {staff.map((member) => (
                  <Card key={member.id} className="p-4 bg-secondary/30">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {ADMIN_ROLES.includes(member.role) && <Crown className="h-4 w-4 text-primary" />}
                          <h3 className="font-semibold text-foreground">{member.name}</h3>
                          <Badge variant={member.isActive ? "default" : "secondary"}>
                            {member.isActive ? (
                              <>
                                <UserCheck className="h-3 w-3 mr-1" />
                                Active
                              </>
                            ) : (
                              <>
                                <UserX className="h-3 w-3 mr-1" />
                                Inactive
                              </>
                            )}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{member.email}</p>
                        <p className="text-sm text-muted-foreground">{member.department} • {member.role}</p>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`access-${member.id}`} className="text-sm">
                            Access
                          </Label>
                          <Switch
                            id={`access-${member.id}`}
                            checked={member.isActive}
                            onCheckedChange={() => handleToggleAccess(member.id, member.isActive)}
                          />
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteStaff(member.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Add Staff Tab */}
          <TabsContent value="add">
            <Card className="p-6 max-w-2xl">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Add New Staff Member
              </h2>
              
              <form onSubmit={handleAddStaff} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={newStaff.name}
                    onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                    placeholder="Enter staff member's name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newStaff.email}
                    onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                    placeholder="staff@school.edu"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    value={newStaff.department}
                    onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value })}
                    placeholder="e.g., Mathematics, Administration"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role *</Label>
                  <Select value={newStaff.role} onValueChange={(value: StaffRole) => setNewStaff({ ...newStaff, role: value })}>
                    <SelectTrigger id="role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Proprietor">
                        <div className="flex items-center gap-2">
                          <Crown className="h-4 w-4 text-primary" />
                          Proprietor
                        </div>
                      </SelectItem>
                      <SelectItem value="Principal">
                        <div className="flex items-center gap-2">
                          <Crown className="h-4 w-4 text-primary" />
                          Principal
                        </div>
                      </SelectItem>
                      <SelectItem value="Vice Principal">
                        <div className="flex items-center gap-2">
                          <Crown className="h-4 w-4 text-primary" />
                          Vice Principal
                        </div>
                      </SelectItem>
                      <SelectItem value="Headmaster">
                        <div className="flex items-center gap-2">
                          <Crown className="h-4 w-4 text-primary" />
                          Headmaster
                        </div>
                      </SelectItem>
                      <SelectItem value="Headmistress">
                        <div className="flex items-center gap-2">
                          <Crown className="h-4 w-4 text-primary" />
                          Headmistress
                        </div>
                      </SelectItem>
                      <SelectItem value="Staff">Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    id="active"
                    checked={newStaff.isActive}
                    onCheckedChange={(checked) => setNewStaff({ ...newStaff, isActive: checked })}
                  />
                  <Label htmlFor="active">Grant immediate access</Label>
                </div>

                <Button type="submit" className="w-full">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Staff Member
                </Button>
              </form>
            </Card>
          </TabsContent>

          {/* Usage Logs Tab */}
          <TabsContent value="logs">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Usage Logs ({usageLogs.length})
              </h2>
              
              <div className="space-y-2">
                {usageLogs.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No activity logged yet</p>
                ) : (
                  usageLogs.map((log) => (
                    <Card key={log.id} className="p-4 bg-secondary/30">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-foreground">{log.staffName}</p>
                          <p className="text-sm text-muted-foreground">{log.action}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">
                            {new Date(log.timestamp).toLocaleDateString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminPanel;
