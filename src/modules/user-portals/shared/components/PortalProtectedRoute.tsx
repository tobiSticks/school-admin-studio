/**
 * Portal Protected Route Component
 * Protects portal routes and redirects to login if not authenticated or unauthorized
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUserPortalAuth, PortalRole } from '../contexts/UserPortalAuthContext';
import { Loader2 } from 'lucide-react';

interface PortalProtectedRouteProps {
  children: React.ReactNode;
  requiredRole: PortalRole;
}

export const PortalProtectedRoute = ({ children, requiredRole }: PortalProtectedRouteProps) => {
  const { isAuthenticated, isLoading, hasPortalAccess, setActivePortal } = useUserPortalAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading portal...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`/portal/${requiredRole}/login`} state={{ from: location }} replace />;
  }

  if (!hasPortalAccess(requiredRole)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4 max-w-md p-6">
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
            <span className="text-2xl">🚫</span>
          </div>
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="text-muted-foreground">
            You do not have access to the {requiredRole.replace('_', ' ')} portal. 
            Please contact your administrator to request access.
          </p>
          <div className="flex gap-2 justify-center">
            <a 
              href={`/portal/${requiredRole}/login`}
              className="text-primary hover:underline"
            >
              Try Different Account
            </a>
            <span className="text-muted-foreground">|</span>
            <a 
              href="/"
              className="text-primary hover:underline"
            >
              Go Home
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Set the active portal when access is granted
  React.useEffect(() => {
    setActivePortal(requiredRole);
  }, [requiredRole, setActivePortal]);

  return <>{children}</>;
};
