/**
 * Staff Management Component (Admin Only)
 * Interface for managing staff members and their role assignments
 */

import { useState } from 'react';
import { StaffMember, RoleType } from '../../types/roles';
import { mockStaffData } from '../../data/mockStaff';
import { roleMetadata } from '../../data/roleMetadata';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { RoleBadge } from '../RoleBadge';
import { Users, Edit, Save, X } from 'lucide-react';
import { toast } from 'sonner';

export const StaffManagement = () => {
  const [staff, setStaff] = useState<StaffMember[]>(mockStaffData);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRoles, setEditRoles] = useState<RoleType[]>([]);

  // Available roles that can be assigned
  const availableRoles: RoleType[] = ['admin', 'principal', 'bursar', 'accountant', 'teacher', 'librarian', 'hod'];

  /**
   * Start editing a staff member's roles
   */
  const handleEditStart = (member: StaffMember) => {
    setEditingId(member.id);
    setEditRoles([...member.assignedRoles]);
  };

  /**
   * Cancel editing without saving changes
   */
  const handleEditCancel = () => {
    setEditingId(null);
    setEditRoles([]);
  };

  /**
   * Save role changes for a staff member
   */
  const handleEditSave = (memberId: string) => {
    setStaff(staff.map(member => 
      member.id === memberId 
        ? { ...member, assignedRoles: editRoles }
        : member
    ));
    setEditingId(null);
    setEditRoles([]);
    toast.success('Roles updated successfully');
  };

  /**
   * Toggle a role assignment
   */
  const toggleRole = (role: RoleType) => {
    if (editRoles.includes(role)) {
      // Don't allow removing the primary role
      const member = staff.find(s => s.id === editingId);
      if (member && role === member.primaryRole) {
        toast.error('Cannot remove primary role');
        return;
      }
      setEditRoles(editRoles.filter(r => r !== role));
    } else {
      setEditRoles([...editRoles, role]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-3 rounded-lg">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>Staff Role Management</CardTitle>
              <CardDescription>
                Assign multiple dashboard access roles to staff members
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Staff List */}
      <div className="grid gap-4">
        {staff.map((member) => {
          const isEditing = editingId === member.id;
          const currentRoles = isEditing ? editRoles : member.assignedRoles;

          return (
            <Card key={member.id} className="overflow-hidden">
              <CardHeader className="bg-secondary/50">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{member.name}</CardTitle>
                    <CardDescription>
                      {member.email} • {member.employeeId}
                      {member.department && ` • ${member.department} Department`}
                    </CardDescription>
                  </div>
                  
                  {/* Edit Actions */}
                  {!isEditing ? (
                    <Button onClick={() => handleEditStart(member)} size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Manage Roles
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button onClick={() => handleEditSave(member.id)} size="sm" variant="default">
                        <Save className="h-4 w-4 mr-2" />
                        Save
                      </Button>
                      <Button onClick={handleEditCancel} size="sm" variant="outline">
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="pt-6">
                {!isEditing ? (
                  // Display mode - show current roles
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="font-semibold">Primary Role:</span>
                      <RoleBadge role={member.primaryRole} />
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-muted-foreground">
                        Assigned Roles ({member.assignedRoles.length}):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {member.assignedRoles.map(role => (
                          <RoleBadge key={role} role={role} variant="outline" />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  // Edit mode - checkboxes for role assignment
                  <div className="space-y-4">
                    <p className="text-sm font-semibold text-muted-foreground">
                      Select roles to grant dashboard access:
                    </p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {availableRoles.map(role => {
                        const isPrimary = role === member.primaryRole;
                        const isChecked = currentRoles.includes(role);
                        const metadata = roleMetadata[role];

                        return (
                          <div 
                            key={role}
                            className={`flex items-center space-x-3 p-3 rounded-lg border ${
                              isChecked ? 'border-primary/50 bg-primary/5' : 'border-border'
                            }`}
                          >
                            <Checkbox
                              id={`${member.id}-${role}`}
                              checked={isChecked}
                              onCheckedChange={() => toggleRole(role)}
                              disabled={isPrimary}
                            />
                            <label
                              htmlFor={`${member.id}-${role}`}
                              className="flex-1 cursor-pointer"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">
                                  {metadata.name}
                                </span>
                                {isPrimary && (
                                  <span className="text-xs text-accent font-semibold">
                                    Primary
                                  </span>
                                )}
                              </div>
                            </label>
                          </div>
                        );
                      })}
                    </div>

                    {editRoles.length > 1 && (
                      <div className="mt-4 p-3 bg-accent/10 rounded-lg border border-accent/30">
                        <p className="text-sm text-foreground">
                          <span className="font-semibold">{member.name}</span> will have access to{' '}
                          <span className="font-semibold">{editRoles.length}</span> dashboards
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
