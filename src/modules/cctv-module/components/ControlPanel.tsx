import { Grid3x3, Grid2x2, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface ControlPanelProps {
  gridLayout: string;
  onGridLayoutChange: (layout: string) => void;
  groups: string[];
  selectedGroup: string;
  onGroupChange: (group: string) => void;
}

const ControlPanel = ({ gridLayout, onGridLayoutChange, groups, selectedGroup, onGroupChange }: ControlPanelProps) => {
  return (
    <div className="bg-card border-b border-border px-6 py-3">
      <div className="container mx-auto flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground">Grid:</span>
          <div className="flex gap-1">
            {[
              { key: "2x2", icon: Grid2x2 },
              { key: "3x3", icon: Grid3x3 },
              { key: "4x4", icon: LayoutGrid },
            ].map(({ key, icon: Icon }) => (
              <Button
                key={key}
                size="sm"
                variant={gridLayout === key ? "default" : "ghost"}
                onClick={() => onGridLayoutChange(key)}
                className="h-9 w-9 p-0"
              >
                <Icon className="h-4 w-4" />
              </Button>
            ))}
          </div>
        </div>

        {groups.length > 1 && (
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">Group:</span>
            <Select value={selectedGroup} onValueChange={onGroupChange}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Groups</SelectItem>
                {groups.map((g) => (
                  <SelectItem key={g} value={g}>{g}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </div>
  );
};

export default ControlPanel;
