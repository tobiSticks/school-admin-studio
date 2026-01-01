import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { NotificationFilters as FilterType, NotificationType, NotificationPriority, NotificationStatus } from '../types';
import { cn } from '@/lib/utils';

interface NotificationFiltersProps {
  filters: FilterType;
  onFilterChange: (filters: Partial<FilterType>) => void;
  onReset: () => void;
}

const notificationTypes: NotificationType[] = [
  'academic', 'finance', 'attendance', 'communication', 'system',
  'announcement', 'assignment', 'exam', 'fee', 'event'
];

const priorities: NotificationPriority[] = ['low', 'medium', 'high', 'urgent'];
const statuses: NotificationStatus[] = ['unread', 'read', 'archived'];

export const NotificationFiltersComponent: React.FC<NotificationFiltersProps> = ({
  filters,
  onFilterChange,
  onReset,
}) => {
  const activeFiltersCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search notifications..."
          value={filters.searchQuery || ''}
          onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
          className="pl-10"
        />
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap items-center gap-2">
        {/* Type filter */}
        <Select
          value={filters.type || 'all'}
          onValueChange={(value) => onFilterChange({ type: value === 'all' ? undefined : value as NotificationType })}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {notificationTypes.map((type) => (
              <SelectItem key={type} value={type} className="capitalize">
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Priority filter */}
        <Select
          value={filters.priority || 'all'}
          onValueChange={(value) => onFilterChange({ priority: value === 'all' ? undefined : value as NotificationPriority })}
        >
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            {priorities.map((priority) => (
              <SelectItem key={priority} value={priority} className="capitalize">
                {priority}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Status filter */}
        <Select
          value={filters.status || 'all'}
          onValueChange={(value) => onFilterChange({ status: value === 'all' ? undefined : value as NotificationStatus })}
        >
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {statuses.map((status) => (
              <SelectItem key={status} value={status} className="capitalize">
                {status}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Date From */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className={cn('w-[130px] justify-start text-left font-normal', !filters.dateFrom && 'text-muted-foreground')}>
              {filters.dateFrom ? format(new Date(filters.dateFrom), 'PP') : 'From date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
              onSelect={(date) => onFilterChange({ dateFrom: date?.toISOString() })}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        {/* Date To */}
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className={cn('w-[130px] justify-start text-left font-normal', !filters.dateTo && 'text-muted-foreground')}>
              {filters.dateTo ? format(new Date(filters.dateTo), 'PP') : 'To date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={filters.dateTo ? new Date(filters.dateTo) : undefined}
              onSelect={(date) => onFilterChange({ dateTo: date?.toISOString() })}
              initialFocus
            />
          </PopoverContent>
        </Popover>

        {/* Reset */}
        {activeFiltersCount > 0 && (
          <Button variant="ghost" size="sm" onClick={onReset} className="gap-1">
            <X className="w-4 h-4" />
            Reset ({activeFiltersCount})
          </Button>
        )}
      </div>

      {/* Active filters badges */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.type && (
            <Badge variant="secondary" className="gap-1 capitalize">
              Type: {filters.type}
              <X className="w-3 h-3 cursor-pointer" onClick={() => onFilterChange({ type: undefined })} />
            </Badge>
          )}
          {filters.priority && (
            <Badge variant="secondary" className="gap-1 capitalize">
              Priority: {filters.priority}
              <X className="w-3 h-3 cursor-pointer" onClick={() => onFilterChange({ priority: undefined })} />
            </Badge>
          )}
          {filters.status && (
            <Badge variant="secondary" className="gap-1 capitalize">
              Status: {filters.status}
              <X className="w-3 h-3 cursor-pointer" onClick={() => onFilterChange({ status: undefined })} />
            </Badge>
          )}
          {filters.searchQuery && (
            <Badge variant="secondary" className="gap-1">
              Search: "{filters.searchQuery}"
              <X className="w-3 h-3 cursor-pointer" onClick={() => onFilterChange({ searchQuery: undefined })} />
            </Badge>
          )}
        </div>
      )}
    </div>
  );
};
