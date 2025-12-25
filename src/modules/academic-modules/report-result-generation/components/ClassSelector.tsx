import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Users, 
  Calculator, 
  CheckCircle2, 
  Clock, 
  Search,
  ChevronRight,
  BarChart3
} from 'lucide-react';
import { mockClasses } from '../data/mockData';
import { ComputationStatus } from '../types';

interface ClassSelectorProps {
  onSelectClass: (classId: string) => void;
  selectedClassId?: string;
}

export const ClassSelector = ({ onSelectClass, selectedClassId }: ClassSelectorProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<ComputationStatus | 'all'>('all');

  // Mock statuses for demonstration
  const classStatuses: Record<string, ComputationStatus> = {
    '1': 'computed',
    '2': 'pending',
    '3': 'approved',
    '4': 'pending',
    '5': 'in_progress',
    '6': 'published',
    '7': 'pending',
    '8': 'pending',
  };

  const getStatusBadge = (status: ComputationStatus) => {
    const variants: Record<ComputationStatus, { variant: 'default' | 'secondary' | 'outline' | 'destructive', label: string }> = {
      pending: { variant: 'outline', label: 'Pending' },
      in_progress: { variant: 'secondary', label: 'In Progress' },
      computed: { variant: 'default', label: 'Computed' },
      approved: { variant: 'default', label: 'Approved' },
      published: { variant: 'default', label: 'Published' },
    };
    return variants[status];
  };

  const filteredClasses = mockClasses.filter((cls) => {
    const matchesSearch = cls.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cls.classTeacher.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = levelFilter === 'all' || cls.level === levelFilter;
    const matchesStatus = statusFilter === 'all' || classStatuses[cls.id] === statusFilter;
    return matchesSearch && matchesLevel && matchesStatus;
  });

  const levels = [...new Set(mockClasses.map(c => c.level))];

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by class name or teacher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-full md:w-[150px]">
              <SelectValue placeholder="Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              {levels.map((level) => (
                <SelectItem key={level} value={level}>{level}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ComputationStatus | 'all')}>
            <SelectTrigger className="w-full md:w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="computed">Computed</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="published">Published</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Class Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredClasses.map((cls) => {
          const status = classStatuses[cls.id];
          const statusBadge = getStatusBadge(status);
          const isSelected = selectedClassId === cls.id;

          return (
            <Card 
              key={cls.id}
              className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                isSelected ? 'ring-2 ring-primary border-primary' : ''
              }`}
              onClick={() => onSelectClass(cls.id)}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-bold text-lg">{cls.name}</h3>
                  <p className="text-sm text-muted-foreground">{cls.classTeacher}</p>
                </div>
                <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{cls.totalStudents} Students</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm">
                  {status === 'pending' && <Clock className="h-4 w-4 text-yellow-500" />}
                  {status === 'in_progress' && <Calculator className="h-4 w-4 text-blue-500" />}
                  {(status === 'computed' || status === 'approved' || status === 'published') && 
                    <CheckCircle2 className="h-4 w-4 text-green-500" />}
                  <span className="text-muted-foreground">
                    {status === 'pending' && 'Results not computed'}
                    {status === 'in_progress' && 'Computing...'}
                    {status === 'computed' && 'Ready for review'}
                    {status === 'approved' && 'Approved'}
                    {status === 'published' && 'Published'}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t flex items-center justify-between">
                <Button variant="ghost" size="sm" className="gap-1">
                  <BarChart3 className="h-4 w-4" />
                  View Details
                </Button>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Card>
          );
        })}
      </div>

      {filteredClasses.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No classes match your search criteria</p>
        </Card>
      )}
    </div>
  );
};
