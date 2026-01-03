/**
 * Tenant Dashboard Redirect
 * Redirects authenticated users to the main admin dashboard
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useTenantAuth } from '../contexts/TenantAuthContext';

export default function TenantDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useTenantAuth();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        // Redirect to main dashboard
        navigate('/', { replace: true });
      } else {
        navigate('/tenant/login', { replace: true });
      }
    }
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
        <p className="mt-2 text-muted-foreground">Redirecting...</p>
      </div>
    </div>
  );
}
