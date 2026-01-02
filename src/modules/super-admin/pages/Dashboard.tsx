/**
 * Super Admin Dashboard Page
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
  Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SuperAdminLayout } from '../components/SuperAdminLayout';
import { StatCard } from '../components/StatCard';
import { SchoolCard } from '../components/SchoolCard';
import { CreateSchoolDialog } from '../components/CreateSchoolDialog';
import { mockSchools, mockDashboardStats, mockActivityLogs } from '../data/mockData';
import { useSuperAdminAuth } from '../contexts/SuperAdminAuthContext';
import { Navigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function SuperAdminDashboard() {
  const { isAuthenticated } = useSuperAdminAuth();
  const navigate = useNavigate();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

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

  const handleAccessAdmin = (school: { id: string }) => {
    // Navigate to the regular admin dashboard
    // In production, this would include proper session/token handoff
    window.open('/', '_blank');
  };

  return (
    <SuperAdminLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Welcome back, Super Admin</h1>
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
            value={mockDashboardStats.totalSchools}
            subtitle={`${mockDashboardStats.activeSchools} active`}
            icon={School}
            trend={{ value: 12, isPositive: true }}
            iconClassName="bg-gradient-to-br from-primary to-primary/60"
          />
          <StatCard
            title="Total Students"
            value={mockDashboardStats.totalStudents.toLocaleString()}
            subtitle="Across all schools"
            icon={GraduationCap}
            trend={{ value: 8, isPositive: true }}
            iconClassName="bg-gradient-to-br from-blue-500 to-blue-600"
          />
          <StatCard
            title="Total Staff"
            value={mockDashboardStats.totalStaff.toLocaleString()}
            subtitle="Teachers & administrators"
            icon={Users}
            trend={{ value: 5, isPositive: true }}
            iconClassName="bg-gradient-to-br from-emerald-500 to-emerald-600"
          />
          <StatCard
            title="Monthly Revenue"
            value={formatCurrency(mockDashboardStats.monthlyRevenue)}
            subtitle={`${mockDashboardStats.activeSubscriptions} active subscriptions`}
            icon={CreditCard}
            trend={{ value: 15, isPositive: true }}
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
            <div className="grid gap-4 md:grid-cols-2">
              {mockSchools.slice(0, 4).map((school) => (
                <SchoolCard 
                  key={school.id} 
                  school={school}
                  onAccessAdmin={handleAccessAdmin}
                />
              ))}
            </div>
          </div>

          {/* Activity Log */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Recent Activity</h2>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/super-admin/logs')}
              >
                View All
              </Button>
            </div>
            <Card>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {mockActivityLogs.slice(0, 5).map((log) => (
                    <div key={log.id} className="p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                          <Clock className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-foreground">{log.action}</p>
                          {log.schoolName && (
                            <p className="text-xs text-muted-foreground truncate">
                              {log.schoolName}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(new Date(log.timestamp), 'MMM d, yyyy • h:mm a')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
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
              Key metrics and subscription distribution
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-4">
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-3xl font-bold text-foreground">
                  {mockSchools.filter(s => s.subscriptionPlan === 'enterprise').length}
                </p>
                <p className="text-sm text-muted-foreground">Enterprise</p>
                <Badge variant="secondary" className="mt-2 bg-amber-500/10 text-amber-500">
                  Premium Tier
                </Badge>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-3xl font-bold text-foreground">
                  {mockSchools.filter(s => s.subscriptionPlan === 'premium').length}
                </p>
                <p className="text-sm text-muted-foreground">Premium</p>
                <Badge variant="secondary" className="mt-2 bg-purple-500/10 text-purple-500">
                  Full Features
                </Badge>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-3xl font-bold text-foreground">
                  {mockSchools.filter(s => s.subscriptionPlan === 'standard').length}
                </p>
                <p className="text-sm text-muted-foreground">Standard</p>
                <Badge variant="secondary" className="mt-2 bg-blue-500/10 text-blue-500">
                  Core Features
                </Badge>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted/50">
                <p className="text-3xl font-bold text-foreground">
                  {mockSchools.filter(s => s.subscriptionPlan === 'basic').length}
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
