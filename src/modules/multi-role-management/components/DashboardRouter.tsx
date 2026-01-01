/**
 * Dashboard Router Component
 * Routes to appropriate dashboard based on active role
 */
import { Route, Routes, Navigate } from "react-router-dom";
import { useAuth } from '../contexts/AuthContext';
import { AdminDashboard } from './dashboards/AdminDashboard';
import { BursarDashboard } from './dashboards/BursarDashboard';
import { AccountantDashboard } from './dashboards/AccountantDashboard';
import { TeacherDashboard } from './dashboards/TeacherDashboard';
import { LibrarianDashboard } from './dashboards/LibrarianDashboard';
import { HODDashboard } from './dashboards/HODDashboard';
import { PrincipalDashboard } from './dashboards/PrincipalDashboard';
import { RoleBadge } from './RoleBadge';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export const DashboardRouter = () => {
  const { activeRole, currentUser } = useAuth();

  // Check if user has access to this role
  if (!currentUser?.assignedRoles.includes(activeRole)) {
    return (
      <div className="p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            You do not have access to this dashboard. Please contact your administrator.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Render dashboard based on active role
  const renderDashboard = () => {
    switch (activeRole) {
      case 'admin':
        return <AdminDashboard />;
      case 'bursar':
        return <BursarDashboard />;
      case 'accountant':
        return <AccountantDashboard />;
      case 'teacher':
        return <TeacherDashboard />;
      case 'librarian':
        return <LibrarianDashboard />;
      case 'hod':
        return <HODDashboard />;
      case 'principal':
        return <PrincipalDashboard />;
      default:
        return (
          <div className="p-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Dashboard Not Found</AlertTitle>
              <AlertDescription>
                The dashboard for <RoleBadge role={activeRole} /> is not available.
              </AlertDescription>
            </Alert>
          </div>
        );
    }
  };

  return <div className="min-h-screen bg-background">{renderDashboard()}</div>;
};
