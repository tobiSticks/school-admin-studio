import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserRole, USER_ROLES } from "../types/timetable";
import { GraduationCap } from "lucide-react";

interface TimetableHeaderProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
}

export const TimetableHeader = ({ currentRole, onRoleChange }: TimetableHeaderProps) => {
  return (
    <header className="bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
              <GraduationCap className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">School Timetable Manager</h1>
              <p className="text-primary-foreground/80 text-sm">Nigerian School Management System</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm text-primary-foreground/80">Current Role:</span>
            <Select value={currentRole} onValueChange={(value) => onRoleChange(value as UserRole)}>
              <SelectTrigger className="w-[180px] bg-white/10 border-white/20 text-primary-foreground backdrop-blur-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {USER_ROLES.map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    {role.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </header>
  );
};
