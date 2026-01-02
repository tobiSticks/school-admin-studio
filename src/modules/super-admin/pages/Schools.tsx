/**
 * Schools Management Page
 * Uses real database data with proper tenant isolation
 */

import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Plus, Search, Filter, Grid, List, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SuperAdminLayout } from '../components/SuperAdminLayout';
import { SchoolCard } from '../components/SchoolCard';
import { CreateSchoolDialog } from '../components/CreateSchoolDialog';
import { useSuperAdminAuth } from '../contexts/SuperAdminAuthContext';
import { useSchools } from '../hooks/useSchools';

export default function SchoolsPage() {
  const { isAuthenticated, isLoading: authLoading } = useSuperAdminAuth();
  const { schools, isLoading: schoolsLoading, fetchSchools } = useSchools();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [planFilter, setPlanFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/super-admin/login" replace />;
  }

  // Transform schools data for SchoolCard component
  const transformedSchools = schools.map(school => ({
    id: school.id,
    name: school.name,
    code: school.slug,
    address: school.address || '',
    city: '',
    state: '',
    country: 'Nigeria',
    phone: school.phone || '',
    email: school.email || '',
    logo: school.logo_url || undefined,
    status: school.subscription_status === 'active' ? 'active' as const : 
            school.subscription_status === 'suspended' ? 'suspended' as const : 'inactive' as const,
    subscriptionPlan: (school.subscription_plan || 'basic') as 'basic' | 'standard' | 'premium' | 'enterprise',
    subscriptionStatus: school.subscription_status === 'cancelled' ? 'expired' as const : 
                        school.subscription_status === 'trial' ? 'trial' as const : 'active' as const,
    studentCount: school.max_students || 0,
    staffCount: school.max_staff || 0,
    createdAt: school.created_at,
    expiresAt: school.updated_at,
  }));

  const filteredSchools = transformedSchools.filter((school) => {
    const matchesSearch = school.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      school.code.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || school.status === statusFilter;
    const matchesPlan = planFilter === 'all' || school.subscriptionPlan === planFilter;
    
    return matchesSearch && matchesStatus && matchesPlan;
  });

  const handleAccessAdmin = (school: { id: string }) => {
    window.open(`/?school=${school.id}`, '_blank');
  };

  const handleSchoolCreated = () => {
    fetchSchools();
  };

  return (
    <SuperAdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Schools Management</h1>
            <p className="text-muted-foreground">Manage all registered schools on the platform. Each school has isolated data.</p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create New School
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search schools by name or slug..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
            <Select value={planFilter} onValueChange={setPlanFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Plan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Plans</SelectItem>
                <SelectItem value="basic">Basic</SelectItem>
                <SelectItem value="standard">Standard</SelectItem>
                <SelectItem value="premium">Premium</SelectItem>
                <SelectItem value="enterprise">Enterprise</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex border border-border rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <p className="text-sm text-muted-foreground">
          Showing {filteredSchools.length} of {transformedSchools.length} schools
        </p>

        {/* Schools Grid/List */}
        {schoolsLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredSchools.length > 0 ? (
          <div className={viewMode === 'grid' 
            ? 'grid gap-4 md:grid-cols-2 lg:grid-cols-3' 
            : 'space-y-4'
          }>
            {filteredSchools.map((school) => (
              <SchoolCard 
                key={school.id} 
                school={school}
                onAccessAdmin={handleAccessAdmin}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              {transformedSchools.length === 0 
                ? 'No schools registered yet. Create your first school to get started.'
                : 'No schools found matching your criteria.'}
            </p>
            {transformedSchools.length === 0 ? (
              <Button className="mt-4" onClick={() => setCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create First School
              </Button>
            ) : (
              <Button 
                variant="link" 
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setPlanFilter('all');
                }}
              >
                Clear filters
              </Button>
            )}
          </div>
        )}
      </div>

      <CreateSchoolDialog 
        open={createDialogOpen} 
        onOpenChange={setCreateDialogOpen}
        onSchoolCreated={handleSchoolCreated}
      />
    </SuperAdminLayout>
  );
}
