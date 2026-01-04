/**
 * Portal Protected Route Component
 * Protects portal routes and redirects to login if not authenticated or unauthorized
 * IMPORTANT: Tenant admins (school admins and super admins) can access ALL portals
 */

import React, { useState, useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUserPortalAuth, PortalRole } from '../contexts/UserPortalAuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Loader2 } from 'lucide-react';

interface PortalProtectedRouteProps {
  children: React.ReactNode;
  requiredRole: PortalRole;
}

export const PortalProtectedRoute = ({ children, requiredRole }: PortalProtectedRouteProps) => {
  const { isAuthenticated, isLoading, hasPortalAccess, setActivePortal, user } = useUserPortalAuth();
  const location = useLocation();

  const [isTenantAdmin, setIsTenantAdmin] = useState(false);
  const [adminLoading, setAdminLoading] = useState(true);

  // Tenant admins (school admins and super admins) can access ALL portals.
  // We intentionally check this via database functions (RPC) to avoid any RLS/select issues.
  useEffect(() => {
    let cancelled = false;

    const checkTenantAdmin = async () => {
      if (!user?.id) {
        if (!cancelled) {
          setIsTenantAdmin(false);
          setAdminLoading(false);
        }
        return;
      }

      try {
        const [{ data: superAdmin }, { data: schoolId }] = await Promise.all([
          supabase.rpc('is_super_admin', { _user_id: user.id }),
          supabase.rpc('get_user_school_id', { _user_id: user.id }),
        ]);

        let schoolAdmin = false;
        if (schoolId) {
          const { data } = await supabase.rpc('is_school_admin', {
            _user_id: user.id,
            _school_id: schoolId,
          });
          schoolAdmin = data === true;
        }

        if (!cancelled) {
          setIsTenantAdmin(superAdmin === true || schoolAdmin);
        }
      } catch (err) {
        console.error('Error checking tenant admin status:', err);
        if (!cancelled) setIsTenantAdmin(false);
      } finally {
        if (!cancelled) setAdminLoading(false);
      }
    };

    checkTenantAdmin();

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // Tenant admins can access all portals
  const isAdmin = isTenantAdmin;
  const canAccess = isAdmin || hasPortalAccess(requiredRole);

  // Set the active portal when access is granted (must be before any returns!)
  useEffect(() => {
    if (canAccess && !isLoading && !adminLoading) {
      setActivePortal(requiredRole);
    }
  }, [canAccess, isLoading, adminLoading, requiredRole, setActivePortal]);

  // --- All hooks are now above. Conditional returns below. ---

  if (isLoading || adminLoading) {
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

  return <>{children}</>;
};
