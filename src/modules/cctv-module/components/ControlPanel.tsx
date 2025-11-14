import { Grid3x3, Grid2x2, LayoutGrid, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ControlPanelProps {
  gridLayout: string;
  onGridLayoutChange: (layout: string) => void;
  activeRole: string;
  onRoleChange: (role: string) => void;
}

const ControlPanel = ({ gridLayout, onGridLayoutChange, activeRole, onRoleChange }: ControlPanelProps) => {
  return (
    <div className="bg-card border-b border-border px-6 py-3">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground">View:</span>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={gridLayout === "2x2" ? "default" : "ghost"}
              onClick={() => onGridLayoutChange("2x2")}
              className="h-9 w-9 p-0"
            >
              <Grid2x2 className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant={gridLayout === "3x3" ? "default" : "ghost"}
              onClick={() => onGridLayoutChange("3x3")}
              className="h-9 w-9 p-0"
            >
              <Grid3x3 className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant={gridLayout === "4x4" ? "default" : "ghost"}
              onClick={() => onGridLayoutChange("4x4")}
              className="h-9 w-9 p-0"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground">Role:</span>
          <Select value={activeRole} onValueChange={onRoleChange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Admin">Admin</SelectItem>
              <SelectItem value="Security">Security</SelectItem>
              <SelectItem value="Teacher">Teacher</SelectItem>
            </SelectContent>
          </Select>

          <Button size="sm" variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
