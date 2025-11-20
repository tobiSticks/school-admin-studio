import { useState } from 'react';
import { useAlumni } from '@/contexts/AlumniContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Shield } from 'lucide-react';
import { StaffPermission } from '@/types/alumni';
import { toast } from 'sonner';

const permissionLabels: Record<StaffPermission, string> = {
  alumni_records: 'Alumni Records',
  class_sets: 'Class Sets',
  events: 'Events',
  donations: 'Donations',
  announcements: 'Announcements',
};

export const StaffDelegationPage = () => {
  const { users, updateUserPermissions, currentUser } = useAlumni();
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [tempPermissions, setTempPermissions] = useState<StaffPermission[]>([]);

  const isAdmin = currentUser.role === 'admin';
  const staffMembers = users.filter((u) => u.role === 'staff');

  const startEditing = (userId: string, currentPermissions: StaffPermission[]) => {
    setEditingUser(userId);
    setTempPermissions([...currentPermissions]);
  };

  const togglePermission = (permission: StaffPermission) => {
    setTempPermissions((prev) =>
      prev.includes(permission)
        ? prev.filter((p) => p !== permission)
        : [...prev, permission]
    );
  };

  const savePermissions = () => {
    if (editingUser) {
      updateUserPermissions(editingUser, tempPermissions);
      toast.success('Permissions updated successfully');
      setEditingUser(null);
      setTempPermissions([]);
    }
  };

  const cancelEditing = () => {
    setEditingUser(null);
    setTempPermissions([]);
  };

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Staff Delegation</h1>
          <p className="text-muted-foreground mt-2">View and manage staff permissions</p>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              Only administrators can manage staff permissions
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Staff Delegation</h1>
        <p className="text-muted-foreground mt-2">Manage staff member permissions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {staffMembers.map((staff) => {
          const isEditing = editingUser === staff.id;
          const permissions = isEditing ? tempPermissions : staff.permissions || [];

          return (
            <Card key={staff.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    <span>{staff.name}</span>
                  </div>
                  <Badge variant="outline">{staff.role}</Badge>
                </CardTitle>
                <p className="text-sm text-muted-foreground">{staff.email}</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-3">Permissions</h4>
                  <div className="space-y-3">
                    {(Object.keys(permissionLabels) as StaffPermission[]).map(
                      (permission) => (
                        <div
                          key={permission}
                          className="flex items-center space-x-2"
                        >
                          <Checkbox
                            id={`${staff.id}-${permission}`}
                            checked={permissions.includes(permission)}
                            onCheckedChange={() =>
                              isEditing && togglePermission(permission)
                            }
                            disabled={!isEditing}
                          />
                          <Label
                            htmlFor={`${staff.id}-${permission}`}
                            className="text-sm font-normal cursor-pointer"
                          >
                            {permissionLabels[permission]}
                          </Label>
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  {isEditing ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={cancelEditing}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={savePermissions}
                        className="flex-1"
                      >
                        Save Changes
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        startEditing(staff.id, staff.permissions || [])
                      }
                      className="w-full"
                    >
                      Edit Permissions
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {staffMembers.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No staff members found</p>
        </div>
      )}
    </div>
  );
};
