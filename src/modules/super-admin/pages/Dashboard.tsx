/**
 * Super Admin Dashboard Page
 * Uses real database data with proper tenant isolation
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  School, 
  Users, 
  GraduationCap, 
  CreditCard, 
  TrendingUp, 
  Plus,
  ArrowRight,
  Clock,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SuperAdminLayout } from '../components/SuperAdminLayout';
import { StatCard } from '../components/StatCard';
import { SchoolCard } from '../components/SchoolCard';
import { CreateSchoolDialog } from '../components/CreateSchoolDialog';
import { useSuperAdminAuth } from '../contexts/SuperAdminAuthContext';
import { useSchools } from '../hooks/useSchools';
import { Navigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function SuperAdminDashboard() {
  const { isAuthenticated, isLoading: authLoading, superAdmin } = useSuperAdminAuth();
  const { schools, isLoading: schoolsLoading } = useSchools();
  const navigate = useNavigate();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate stats from real data
  const stats = {
    totalSchools: schools.length,
    activeSchools: schools.filter(s => s.subscription_status === 'active').length,
    trialSchools: schools.filter(s => s.subscription_status === 'trial').length,
    totalStudents: schools.reduce((acc, s) => acc + (s.max_students || 0), 0),
    totalStaff: schools.reduce((acc, s) => acc + (s.max_staff || 0), 0),
  };

  const handleAccessAdmin = (school: { id: string }) => {
    // Navigate to the tenant dashboard with school context
    // In production, this would include proper session/token handoff
    window.open(`/?school=${school.id}`, '_blank');
  };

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

  return (
    <SuperAdminLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Welcome back{superAdmin?.name ? `, ${superAdmin.name}` : ''}
            </h1>
            <p className="text-muted-foreground">Here's an overview of your multi-tenancy platform</p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create New School
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Schools"
            value={stats.totalSchools}
            subtitle={`${stats.activeSchools} active, ${stats.trialSchools} trial`}
            icon={School}
            iconClassName="bg-gradient-to-br from-primary to-primary/60"
          />
          <StatCard
            title="Max Students Capacity"
            value={stats.totalStudents.toLocaleString()}
            subtitle="Across all schools"
            icon={GraduationCap}
            iconClassName="bg-gradient-to-br from-blue-500 to-blue-600"
          />
          <StatCard
            title="Max Staff Capacity"
            value={stats.totalStaff.toLocaleString()}
            subtitle="Teachers & administrators"
            icon={Users}
            iconClassName="bg-gradient-to-br from-emerald-500 to-emerald-600"
          />
          <StatCard
            title="Subscription Plans"
            value={schools.filter(s => s.subscription_status === 'active').length}
            subtitle="Active subscriptions"
            icon={CreditCard}
            iconClassName="bg-gradient-to-br from-amber-500 to-amber-600"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Schools List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Registered Schools</h2>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/super-admin/schools')}
              >
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            
            {schoolsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : transformedSchools.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {transformedSchools.slice(0, 4).map((school) => (
                  <SchoolCard 
                    key={school.id} 
                    school={school}
                    onAccessAdmin={handleAccessAdmin}
                  />
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <School className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground text-center">
                    No schools registered yet. Create your first school to get started.
                  </p>
                  <Button className="mt-4" onClick={() => setCreateDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create First School
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Recent Activity */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Recent Schools</h2>
            </div>
            <Card>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {transformedSchools.slice(0, 5).map((school) => (
                    <div key={school.id} className="p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                          <Clock className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-foreground">{school.name}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {school.subscriptionPlan} plan
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(new Date(school.createdAt), 'MMM d, yyyy')}
                          </p>
                        </div>
                        <Badge variant={school.subscriptionStatus === 'active' ? 'default' : 'secondary'}>
                          {school.subscriptionStatus}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {transformedSchools.length === 0 && (
                    <div className="p-4 text-center text-muted-foreground text-sm">
                      No schools yet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Platform Overview
            </CardTitle>
            <CardDescription>
              Subscription distribution across schools
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-4">
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-3xl font-bold text-foreground">
                  {schools.filter(s => s.subscription_plan === 'enterprise').length}
                </p>
                <p className="text-sm text-muted-foreground">Enterprise</p>
                <Badge variant="secondary" className="mt-2 bg-amber-500/10 text-amber-500">
                  Premium Tier
                </Badge>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-3xl font-bold text-foreground">
                  {schools.filter(s => s.subscription_plan === 'premium').length}
                </p>
                <p className="text-sm text-muted-foreground">Premium</p>
                <Badge variant="secondary" className="mt-2 bg-purple-500/10 text-purple-500">
                  Full Features
                </Badge>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-3xl font-bold text-foreground">
                  {schools.filter(s => s.subscription_plan === 'standard').length}
                </p>
                <p className="text-sm text-muted-foreground">Standard</p>
                <Badge variant="secondary" className="mt-2 bg-blue-500/10 text-blue-500">
                  Core Features
                </Badge>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-3xl font-bold text-foreground">
                  {schools.filter(s => s.subscription_plan === 'basic').length}
                </p>
                <p className="text-sm text-muted-foreground">Basic</p>
                <Badge variant="secondary" className="mt-2 bg-gray-500/10 text-gray-500">
                  Starter
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <CreateSchoolDialog 
        open={createDialogOpen} 
        onOpenChange={setCreateDialogOpen} 
      />
    </SuperAdminLayout>
  );
}
