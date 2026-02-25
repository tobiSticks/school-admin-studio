import { Search, Filter, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ActivityFilters, PORTALS, CATEGORIES, CATEGORY_LABELS } from "./types";

interface Props {
  filters: ActivityFilters;
  onFilterChange: (filters: ActivityFilters) => void;
}

const USER_ROLES = [
  "All Roles",
  "admin",
  "teacher",
  "parent",
  "student",
  "bursar",
  "accountant",
  "librarian",
  "hr",
  "principal",
  "vice_principal",
  "hod",
  "user",
];

export const ActivityFiltersBar = ({ filters, onFilterChange }: Props) => {
  const update = (key: keyof ActivityFilters, value: string) => {
    onFilterChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFilterChange({
      search: "",
      portal: "All Portals",
      category: "All Categories",
      userRole: "All Roles",
      dateFrom: "",
      dateTo: "",
    });
  };

  const hasActiveFilters =
    filters.search ||
    filters.portal !== "All Portals" ||
    filters.category !== "All Categories" ||
    filters.userRole !== "All Roles" ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by user, action, or page..."
            className="pl-10"
            value={filters.search}
            onChange={(e) => update("search", e.target.value)}
          />
        </div>

        <Select value={filters.portal} onValueChange={(v) => update("portal", v)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Portal" />
          </SelectTrigger>
          <SelectContent>
            {PORTALS.map((p) => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.category} onValueChange={(v) => update("category", v)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c === "All Categories" ? c : CATEGORY_LABELS[c] || c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.userRole} onValueChange={(v) => update("userRole", v)}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            {USER_ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {r === "All Roles" ? r : r.charAt(0).toUpperCase() + r.slice(1).replace("_", " ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex gap-2 flex-1">
          <div className="space-y-1 flex-1">
            <label className="text-xs text-muted-foreground">From</label>
            <Input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => update("dateFrom", e.target.value)}
            />
          </div>
          <div className="space-y-1 flex-1">
            <label className="text-xs text-muted-foreground">To</label>
            <Input
              type="date"
              value={filters.dateTo}
              onChange={(e) => update("dateTo", e.target.value)}
            />
          </div>
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground">
            <X className="h-4 w-4 mr-1" /> Clear Filters
          </Button>
        )}
      </div>
    </div>
  );
};
