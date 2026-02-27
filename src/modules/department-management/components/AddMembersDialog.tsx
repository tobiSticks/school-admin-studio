import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, UserPlus } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { StaffOption, DepartmentMember } from "../hooks/useDepartments";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  departmentName: string;
  departmentId: string;
  staffOptions: StaffOption[];
  currentMembers: DepartmentMember[];
  onAdd: (deptId: string, userId: string, name: string, designation?: string) => Promise<void>;
}

export function AddMembersDialog({
  open, onOpenChange, departmentName, departmentId,
  staffOptions, currentMembers, onAdd,
}: Props) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState(false);

  const existingIds = new Set(currentMembers.map((m) => m.user_id));
  const available = staffOptions.filter(
    (s) => !existingIds.has(s.user_id) && s.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggleSelect = (userId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId); else next.add(userId);
      return next;
    });
  };

  const handleAdd = async () => {
    setAdding(true);
    for (const userId of selected) {
      const staff = staffOptions.find((s) => s.user_id === userId);
      if (staff) await onAdd(departmentId, userId, staff.name, staff.designation || undefined);
    }
    setAdding(false);
    setSelected(new Set());
    onOpenChange(false);
  };

  const getInitials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-primary" />
            Add Staff to {departmentName}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search staff..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <ScrollArea className="h-64">
            <div className="space-y-1">
              {available.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-8">
                  {staffOptions.length === 0 ? "No staff profiles found. Add staff profiles first." : "All staff are already in this department."}
                </p>
              )}
              {available.map((staff) => (
                <label
                  key={staff.user_id}
                  className="flex items-center gap-3 p-3 rounded-lg cursor-pointer hover:bg-accent transition-colors"
                >
                  <Checkbox
                    checked={selected.has(staff.user_id)}
                    onCheckedChange={() => toggleSelect(staff.user_id)}
                  />
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary/10 text-primary text-xs">{getInitials(staff.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{staff.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{staff.designation || "Staff"}</p>
                  </div>
                </label>
              ))}
            </div>
          </ScrollArea>
          {selected.size > 0 && (
            <Button onClick={handleAdd} disabled={adding} className="w-full gap-2">
              <UserPlus className="h-4 w-4" />
              {adding ? "Adding..." : `Add ${selected.size} Member${selected.size > 1 ? "s" : ""}`}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
