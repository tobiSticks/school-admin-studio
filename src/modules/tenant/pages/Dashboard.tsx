/**
 * Tenant Dashboard Page
 * Main dashboard for school users
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Users, BookOpen, Calendar, Settings, LogOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTenantAuth } from '../contexts/TenantAuthContext';

export default function TenantDashboard() {
  const navigate = useNavigate();
  const { tenantUser, isAuthenticated, isLoading, logout, schoolAssignment } = useTenantAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/tenant/login');
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/tenant/login');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-foreground">School Dashboard</h1>
              <p className="text-xs text-muted-foreground">
                {tenantUser?.full_name || tenantUser?.email}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground">
            Welcome back, {tenantUser?.full_name || 'User'}!
          </h2>
          <p className="text-muted-foreground mt-1">
            {schoolAssignment 
              ? 'Access your school management tools below.' 
              : 'You are not yet assigned to a school. Please contact your administrator.'}
          </p>
        </div>

        {/* Status Card */}
        {!schoolAssignment && (
          <Card className="mb-8 border-amber-500/50 bg-amber-500/10">
            <CardHeader>
              <CardTitle className="text-amber-700 flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                No School Assignment
              </CardTitle>
              <CardDescription className="text-amber-600">
                Your account has been created, but you haven't been assigned to a school yet. 
                Please contact your school administrator to get access to school features.
              </CardDescription>
            </CardHeader>
          </Card>
        )}

        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/')}>
            <CardHeader className="pb-2">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-2">
                <Users className="h-6 w-6 text-blue-500" />
              </div>
              <CardTitle className="text-lg">Students</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Manage student records and information</CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/')}>
            <CardHeader className="pb-2">
              <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center mb-2">
                <BookOpen className="h-6 w-6 text-green-500" />
              </div>
              <CardTitle className="text-lg">Academics</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Classes, subjects, and curriculum</CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/')}>
            <CardHeader className="pb-2">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-2">
                <Calendar className="h-6 w-6 text-purple-500" />
              </div>
              <CardTitle className="text-lg">Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Timetables and calendar events</CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/')}>
            <CardHeader className="pb-2">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center mb-2">
                <Settings className="h-6 w-6 text-orange-500" />
              </div>
              <CardTitle className="text-lg">Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>Account and preferences</CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* User Info */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Your Profile</CardTitle>
            <CardDescription>Account information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Full Name</p>
                <p className="font-medium">{tenantUser?.full_name || 'Not set'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{tenantUser?.email || 'Not set'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Role</p>
                <p className="font-medium capitalize">{tenantUser?.role || 'User'}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">School Status</p>
                <p className="font-medium">
                  {schoolAssignment ? 'Assigned' : 'Pending Assignment'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
