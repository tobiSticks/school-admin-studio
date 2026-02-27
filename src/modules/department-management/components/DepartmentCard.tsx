import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Crown, MoreVertical, UserPlus, Users, Trash2, Edit, UserMinus } from "lucide-react";
import { AssignHODDialog } from "./AssignHODDialog";
import { AddMembersDialog } from "./AddMembersDialog";
import type { Department, DepartmentMember, StaffOption } from "../hooks/useDepartments";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Props {
  department: Department;
  members: DepartmentMember[];
  staffOptions: StaffOption[];
  onDelete: (id: string) => Promise<void>;
  onAssignHOD: (deptId: string, userId: string, name: string) => Promise<void>;
  onRemoveHOD: (deptId: string) => Promise<void>;
  onAddMember: (deptId: string, userId: string, name: string, designation?: string) => Promise<void>;
  onRemoveMember: (memberId: string, deptId: string) => Promise<void>;
}

export function DepartmentCard({
  department, members, staffOptions,
  onDelete, onAssignHOD, onRemoveHOD, onAddMember, onRemoveMember,
}: Props) {
  const [hodDialogOpen, setHodDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const getInitials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <>
      <Card className="group hover:shadow-lg transition-all duration-300 border-l-4" style={{ borderLeftColor: department.color }}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className="h-12 w-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md"
                style={{ backgroundColor: department.color }}
              >
                {department.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">{department.name}</h3>
                {department.description && (
                  <p className="text-xs text-muted-foreground line-clamp-1">{department.description}</p>
                )}
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setHodDialogOpen(true)}>
                  <Crown className="h-4 w-4 mr-2 text-amber-500" /> Assign HOD
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAddDialogOpen(true)}>
                  <UserPlus className="h-4 w-4 mr-2" /> Add Members
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setDeleteDialogOpen(true)} className="text-destructive focus:text-destructive">
                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* HOD Section */}
          {department.hod_name ? (
            <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 ring-2 ring-amber-500/30">
                  <AvatarFallback className="bg-amber-500/20 text-amber-700 font-semibold text-sm">
                    {getInitials(department.hod_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <Crown className="h-3.5 w-3.5 text-amber-500" />
                    <span className="text-xs font-semibold text-amber-600 uppercase tracking-wide">Head of Department</span>
                  </div>
                  <p className="text-sm font-medium text-foreground">{department.hod_name}</p>
                </div>
              </div>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="w-full border-dashed gap-2 text-muted-foreground"
              onClick={() => setHodDialogOpen(true)}
            >
              <Crown className="h-4 w-4" /> Assign Head of Department
            </Button>
          )}

          {/* Members */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground">
                  Members ({members.length})
                </span>
              </div>
              <Button variant="ghost" size="sm" className="h-7 px-2 gap-1" onClick={() => setAddDialogOpen(true)}>
                <UserPlus className="h-3.5 w-3.5" />
              </Button>
            </div>

            {members.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No members yet</p>
            ) : (
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-accent/50 transition-colors group/member"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                        {getInitials(member.staff_name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{member.staff_name}</p>
                      <p className="text-xs text-muted-foreground truncate">{member.designation || member.role_in_department}</p>
                    </div>
                    {department.hod_user_id === member.user_id && (
                      <Badge variant="outline" className="text-[10px] h-5 border-amber-500/30 text-amber-600">HOD</Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover/member:opacity-100 transition-opacity text-destructive hover:text-destructive"
                      onClick={() => onRemoveMember(member.id, department.id)}
                    >
                      <UserMinus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <AssignHODDialog
        open={hodDialogOpen}
        onOpenChange={setHodDialogOpen}
        departmentName={department.name}
        departmentId={department.id}
        currentHodId={department.hod_user_id}
        staffOptions={staffOptions}
        members={members}
        onAssign={onAssignHOD}
        onRemove={onRemoveHOD}
      />

      <AddMembersDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        departmentName={department.name}
        departmentId={department.id}
        staffOptions={staffOptions}
        currentMembers={members}
        onAdd={onAddMember}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {department.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this department and remove all member assignments. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => onDelete(department.id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
