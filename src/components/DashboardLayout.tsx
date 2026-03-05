import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Header } from "@/components/Header";
import { useTenantAuth } from "@/modules/tenant/contexts/TenantAuthContext";
import {
  useUserPortalAuth,
  type PortalRole,
} from "@/modules/user-portals/shared/contexts/UserPortalAuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";

const STAFF_PORTAL_ROLES: PortalRole[] = [
  "teacher",
  "librarian",
  "bursar",
  "accountant",
  "hod",
  "principal",
  "admin",
  "hr",
  "examination_officer",
];

function getDefaultPortalRedirect(roles: PortalRole[]) {
  if (roles.includes("parent")) return "/communication/parent-portal";
  if (roles.includes("student")) return "/communication/student-portal";
  return "/tenant/login";
}

export function DashboardLayout({
  children,
  requireStaff = true,
}: {
  children: React.ReactNode;
  /**
   * When true (default), this layout enforces staff access.
   * Use false for portal pages which are protected by PortalProtectedRoute.
   */
  requireStaff?: boolean;
}) {
  const navigate = useNavigate();
  const { isAuthenticated: isSignedIn, isLoading: tenantLoading, isSchoolAdmin, user } = useTenantAuth();
  const { portalRoles, isLoading: portalLoading } = useUserPortalAuth();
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

  const isStaff = useMemo(() => {
    return portalRoles.some((r) => STAFF_PORTAL_ROLES.includes(r));
  }, [portalRoles]);

  // School admins, super admins, or staff can access the dashboard
  // IMPORTANT: Tenant admins (isSchoolAdmin or isSuperAdmin) can access ALL modules
  const isAdmin = isSchoolAdmin || isSuperAdmin;
  const canAccessDashboard = isAdmin || isStaff;

  // Only restrict non-admin users who only have parent/student roles
  const isPortalOnlyUser = useMemo(() => {
    if (isAdmin) return false; // Admins are never portal-only
    const portalOnlyRoles: PortalRole[] = ["parent", "student"];
    return portalRoles.length > 0 && portalRoles.every((r) => portalOnlyRoles.includes(r));
  }, [portalRoles, isAdmin]);

  useEffect(() => {
    if (!requireStaff) return;
    if (tenantLoading || portalLoading || superAdminLoading) return;

    if (!isSignedIn) {
      navigate("/tenant/login", { replace: true });
      return;
    }

    // Only redirect portal-only users (parent/student without admin rights)
    if (isPortalOnlyUser) {
      navigate(getDefaultPortalRedirect(portalRoles), { replace: true });
    }
  }, [isSignedIn, isPortalOnlyUser, navigate, portalLoading, portalRoles, requireStaff, tenantLoading, superAdminLoading]);

  if (requireStaff && (tenantLoading || portalLoading || superAdminLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (requireStaff && (!isSignedIn || isPortalOnlyUser)) {
    return null;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col w-0 min-w-0">
          <Header />
          <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8 overflow-x-auto">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
