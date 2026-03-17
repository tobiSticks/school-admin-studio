/**
 * Tenant Dashboard Redirect
 * Redirects authenticated users to their appropriate portal based on role
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useTenantAuth } from '../contexts/TenantAuthContext';
import { supabase } from '@/integrations/supabase/client';

type PortalRole =
  | 'parent'
  | 'student'
  | 'teacher'
  | 'librarian'
  | 'bursar'
  | 'accountant'
  | 'hod'
  | 'principal'
  | 'admin'
  | 'hr'
  | 'examination_officer'
  | 'vice_principal'
  | 'ministry_of_education';

const portalRoutes: Record<PortalRole, string> = {
  principal: '/admin/principal-portal',
  vice_principal: '/admin/vice-principal-portal',
  admin: '/',
  teacher: '/communication/teacher-portal',
  student: '/communication/student-portal',
  parent: '/communication/parent-portal',
  bursar: '/finance/bursar-portal',
  accountant: '/finance/accountant-portal',
  hod: '/admin/academic-coordinator-portal',
  hr: '/admin/hr-portal',
  examination_officer: '/admin/examination-officer-portal',
  librarian: '/',
  ministry_of_education: '/admin/ministry-portal',
};

export default function TenantDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user } = useTenantAuth();
  const [fetchingRoles, setFetchingRoles] = useState(false);

  useEffect(() => {
    const redirectBasedOnRole = async () => {
      if (isLoading) return;
      
      if (!isAuthenticated || !user) {
        navigate('/tenant/login', { replace: true });
        return;
      }

      setFetchingRoles(true);
      
      try {
        // Fetch user's portal roles
        const { data: roles, error } = await supabase
          .rpc('get_user_portal_roles', { _user_id: user.id });

        if (error) {
          console.error('Error fetching portal roles:', error);
          // Default to main dashboard if role check fails
          navigate('/', { replace: true });
          return;
        }

        const userRoles = (roles as PortalRole[]) || [];
        
        // Priority order for redirecting - check most specific roles first
        const priorityOrder: PortalRole[] = [
          'principal',
          'vice_principal',
          'admin',
          'hod',
          'bursar',
          'accountant',
          'hr',
          'examination_officer',
          'teacher',
          'student',
          'parent',
          'librarian',
        ];

        // Find the first matching role in priority order
        const matchedRole = priorityOrder.find(role => userRoles.includes(role));
        
        if (matchedRole && portalRoutes[matchedRole]) {
          navigate(portalRoutes[matchedRole], { replace: true });
        } else {
          // Default to main dashboard if no specific portal role
          navigate('/', { replace: true });
        }
      } catch (err) {
        console.error('Error in role-based redirect:', err);
        navigate('/', { replace: true });
      } finally {
        setFetchingRoles(false);
      }
    };

    redirectBasedOnRole();
  }, [isAuthenticated, isLoading, user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2 text-muted-foreground">
          {fetchingRoles ? 'Loading your portal...' : 'Redirecting...'}
        </p>
      </div>
    </div>
  );
}
