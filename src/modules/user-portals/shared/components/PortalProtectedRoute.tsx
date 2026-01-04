/**
 * Portal Protected Route Component
 * Protects portal routes and redirects to login if not authenticated or unauthorized
 * IMPORTANT: Tenant admins (school admins and super admins) can access ALL portals
 */

import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUserPortalAuth, PortalRole } from '../contexts/UserPortalAuthContext';
import { useTenantAuth } from '@/modules/tenant/contexts/TenantAuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

interface PortalProtectedRouteProps {
  children: React.ReactNode;
  requiredRole: PortalRole;
}

export const PortalProtectedRoute = ({ children, requiredRole }: PortalProtectedRouteProps) => {
  const { isAuthenticated, isLoading, hasPortalAccess, setActivePortal, user } = useUserPortalAuth();
  const { isSchoolAdmin } = useTenantAuth();
  const location = useLocation();
  
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [superAdminLoading, setSuperAdminLoading] = useState(true);

  // Check if user is a super admin
  useEffect(() => {
    const checkSuperAdmin = async () => {
      if (!user?.id) {
        setIsSuperAdmin(false);
        setSuperAdminLoading(false);
        return;
      }
      
      try {
        const { data, error } = await supabase.rpc('is_super_admin', { _user_id: user.id });
        if (!error) {
          setIsSuperAdmin(data === true);
        }
      } catch (err) {
        console.error('Error checking super admin status:', err);
      }
      setSuperAdminLoading(false);
    };
    
    checkSuperAdmin();
  }, [user?.id]);

  // Tenant admins (school admins or super admins) can access ALL portals
  const isAdmin = isSchoolAdmin || isSuperAdmin;

  if (isLoading || superAdminLoading) {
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

  // Admins bypass portal role check - they can access all portals
  const canAccess = isAdmin || hasPortalAccess(requiredRole);

  if (!canAccess) {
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
