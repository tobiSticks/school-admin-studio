import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Crown, Search, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { StaffOption, DepartmentMember } from "../hooks/useDepartments";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  departmentName: string;
  departmentId: string;
  currentHodId: string | null;
  staffOptions: StaffOption[];
  members: DepartmentMember[];
  onAssign: (deptId: string, userId: string, name: string) => Promise<void>;
  onRemove: (deptId: string) => Promise<void>;
}

export function AssignHODDialog({
  open, onOpenChange, departmentName, departmentId,
  currentHodId, staffOptions, members, onAssign, onRemove,
}: Props) {
  const [search, setSearch] = useState("");

  // Show department members + all staff, prefer members
  const memberIds = new Set(members.map((m) => m.user_id));
  const allCandidates = [
    ...members.map((m) => ({ user_id: m.user_id, name: m.staff_name, designation: m.designation, isMember: true })),
    ...staffOptions
      .filter((s) => !memberIds.has(s.user_id))
      .map((s) => ({ user_id: s.user_id, name: s.name, designation: s.designation, isMember: false })),
  ];

  const filtered = allCandidates.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const getInitials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-amber-500" />
            Assign HOD — {departmentName}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {currentHodId && (
            <div className="flex items-center justify-between p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <span className="text-sm font-medium text-foreground">
                Current HOD: {allCandidates.find((c) => c.user_id === currentHodId)?.name || "Unknown"}
              </span>
              <Button size="sm" variant="ghost" onClick={() => onRemove(departmentId)}>
                <X className="h-4 w-4" /> Remove
              </Button>
            </div>
          )}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search staff..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <ScrollArea className="h-64">
            <div className="space-y-1">
              {filtered.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">No staff found</p>
              )}
              {filtered.map((staff) => (
                <button
                  key={staff.user_id}
                  onClick={() => { onAssign(departmentId, staff.user_id, staff.name); onOpenChange(false); }}
                  disabled={staff.user_id === currentHodId}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                    staff.user_id === currentHodId
                      ? "bg-amber-500/10 cursor-default"
                      : "hover:bg-accent"
                  }`}
                >
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">{getInitials(staff.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{staff.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {staff.designation || "Staff"} {staff.isMember ? "" : "• Not in department"}
                    </p>
                  </div>
                  {staff.user_id === currentHodId && (
                    <Crown className="h-4 w-4 text-amber-500 flex-shrink-0" />
                  )}
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
