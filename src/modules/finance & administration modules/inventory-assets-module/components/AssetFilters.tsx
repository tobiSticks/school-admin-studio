import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';
import { AssetCategory, AssetStatus, AssetCondition } from '../types';

interface AssetFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  categoryFilter: AssetCategory | 'all';
  onCategoryChange: (value: AssetCategory | 'all') => void;
  statusFilter: AssetStatus | 'all';
  onStatusChange: (value: AssetStatus | 'all') => void;
  conditionFilter: AssetCondition | 'all';
  onConditionChange: (value: AssetCondition | 'all') => void;
}

export const AssetFilters = ({
  searchTerm,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  conditionFilter,
  onConditionChange,
}: AssetFiltersProps) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div className="relative sm:col-span-2 lg:col-span-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search assets..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 h-10"
        />
      </div>

      <Select value={categoryFilter} onValueChange={(value) => onCategoryChange(value as AssetCategory | 'all')}>
        <SelectTrigger className="h-10">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          <SelectItem value="IT Equipment">IT Equipment</SelectItem>
          <SelectItem value="Furniture">Furniture</SelectItem>
          <SelectItem value="Lab Equipment">Lab Equipment</SelectItem>
          <SelectItem value="Sports Equipment">Sports Equipment</SelectItem>
          <SelectItem value="Library Books">Library Books</SelectItem>
          <SelectItem value="Vehicles">Vehicles</SelectItem>
          <SelectItem value="Buildings">Buildings</SelectItem>
          <SelectItem value="Land">Land</SelectItem>
          <SelectItem value="Other">Other</SelectItem>
        </SelectContent>
      </Select>

      <Select value={statusFilter} onValueChange={(value) => onStatusChange(value as AssetStatus | 'all')}>
        <SelectTrigger className="h-10">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="under-maintenance">Under Maintenance</SelectItem>
          <SelectItem value="retired">Retired</SelectItem>
          <SelectItem value="disposed">Disposed</SelectItem>
          <SelectItem value="missing">Missing</SelectItem>
        </SelectContent>
      </Select>

      <Select value={conditionFilter} onValueChange={(value) => onConditionChange(value as AssetCondition | 'all')}>
        <SelectTrigger className="h-10">
          <SelectValue placeholder="Condition" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Conditions</SelectItem>
          <SelectItem value="excellent">Excellent</SelectItem>
          <SelectItem value="good">Good</SelectItem>
          <SelectItem value="fair">Fair</SelectItem>
          <SelectItem value="poor">Poor</SelectItem>
          <SelectItem value="damaged">Damaged</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};
