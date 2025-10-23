import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, Filter, X } from "lucide-react";
import { EducationalLevel, SubjectCategory } from "@/types/subject";

// Filter Bar Component
// Provides search and filter functionality for subjects
// Allows filtering by educational level and category

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  levelFilter: EducationalLevel | "All";
  onLevelFilterChange: (level: EducationalLevel | "All") => void;
  categoryFilter: SubjectCategory | "All";
  onCategoryFilterChange: (category: SubjectCategory | "All") => void;
  onClearFilters: () => void;
}

export const FilterBar = ({
  searchQuery,
  onSearchChange,
  levelFilter,
  onLevelFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  onClearFilters,
}: FilterBarProps) => {
  // Check if any filters are active
  const hasActiveFilters = searchQuery !== "" || levelFilter !== "All" || categoryFilter !== "All";

  return (
    <div className="flex flex-col gap-3 mb-6">
      {/* Search Input */}
      <div className="relative w-full">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search subjects by name or code..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Level Filter */}
        <Select value={levelFilter} onValueChange={onLevelFilterChange}>
          <SelectTrigger className="w-full sm:flex-1">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <SelectValue placeholder="Level" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Levels</SelectItem>
            <SelectItem value="Creche">Creche</SelectItem>
            <SelectItem value="Nursery">Nursery</SelectItem>
            <SelectItem value="Primary">Primary</SelectItem>
            <SelectItem value="Secondary">Secondary</SelectItem>
          </SelectContent>
        </Select>

        {/* Category Filter */}
        <Select value={categoryFilter} onValueChange={onCategoryFilterChange}>
          <SelectTrigger className="w-full sm:flex-1">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <SelectValue placeholder="Category" />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Categories</SelectItem>
            <SelectItem value="Core">Core</SelectItem>
            <SelectItem value="Elective">Elective</SelectItem>
            <SelectItem value="Vocational">Vocational</SelectItem>
            <SelectItem value="Extra-curricular">Extra-curricular</SelectItem>
          </SelectContent>
        </Select>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <Button
            variant="outline"
            onClick={onClearFilters}
            className="w-full sm:w-auto"
          >
            <X className="h-4 w-4 mr-2" />
            Clear
          </Button>
        )}
      </div>
    </div>
  );
};
