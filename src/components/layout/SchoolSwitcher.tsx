import { useState } from "react";
import { useActiveSchool, type SchoolInfo } from "@/contexts/ActiveSchoolContext";
import { Building2, ChevronDown, Search, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const statusColors: Record<string, string> = {
  active: "bg-green-500/15 text-green-700 dark:text-green-400",
  trial: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  suspended: "bg-red-500/15 text-red-700 dark:text-red-400",
  cancelled: "bg-muted text-muted-foreground",
};

export function SchoolSwitcher() {
  const { schools, activeSchool, switchSchool, isMultiSchool } = useActiveSchool();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  if (!activeSchool) return null;

  // Single school — just show the name, no dropdown
  if (!isMultiSchool) {
    return (
      <div className="flex items-center gap-2 px-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10">
          {activeSchool.school_logo ? (
            <img src={activeSchool.school_logo} alt="" className="h-5 w-5 rounded object-cover" />
          ) : (
            <Building2 className="h-4 w-4 text-primary" />
          )}
        </div>
        <span className="text-sm font-semibold truncate max-w-[160px]">
          {activeSchool.school_name}
        </span>
      </div>
    );
  }

  const filtered = schools.filter(s =>
    s.school_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-2 px-2 h-auto py-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/10">
            {activeSchool.school_logo ? (
              <img src={activeSchool.school_logo} alt="" className="h-5 w-5 rounded object-cover" />
            ) : (
              <Building2 className="h-4 w-4 text-primary" />
            )}
          </div>
          <span className="text-sm font-semibold truncate max-w-[160px]">
            {activeSchool.school_name}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-0" align="start">
        {/* Search */}
        {schools.length > 4 && (
          <div className="p-2 border-b">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search schools..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-8 h-8 text-sm"
              />
            </div>
          </div>
        )}

        {/* School list */}
        <div className="max-h-64 overflow-y-auto p-1">
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground p-3 text-center">No schools found</p>
          ) : (
            filtered.map(school => (
              <SchoolItem
                key={school.school_id}
                school={school}
                isActive={school.school_id === activeSchool.school_id}
                onSelect={() => {
                  switchSchool(school.school_id);
                  setOpen(false);
                  setSearch("");
                }}
              />
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

function SchoolItem({
  school,
  isActive,
  onSelect,
}: {
  school: SchoolInfo;
  isActive: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "w-full flex items-center gap-3 rounded-md px-2.5 py-2 text-left transition-colors",
        isActive
          ? "bg-accent text-accent-foreground"
          : "hover:bg-muted"
      )}
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 shrink-0">
        {school.school_logo ? (
          <img src={school.school_logo} alt="" className="h-6 w-6 rounded object-cover" />
        ) : (
          <Building2 className="h-4 w-4 text-primary" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{school.school_name}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Badge variant="secondary" className={cn("text-[10px] px-1.5 py-0", statusColors[school.subscription_status])}>
            {school.subscription_status}
          </Badge>
          <span className="text-[10px] text-muted-foreground capitalize">{school.role}</span>
        </div>
      </div>
      {isActive && <Check className="h-4 w-4 text-primary shrink-0" />}
    </button>
  );
}
