import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Header } from "@/components/Header";
import { useTenantAuth } from "@/modules/tenant/contexts/TenantAuthContext";
import {
  useUserPortalAuth,
  type PortalRole,
} from "@/modules/user-portals/shared/contexts/UserPortalAuthContext";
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
  const { isAuthenticated: isSignedIn, isLoading: tenantLoading, isSchoolAdmin } = useTenantAuth();
  const { portalRoles, isLoading: portalLoading } = useUserPortalAuth();

  const isStaff = useMemo(() => {
    return portalRoles.some((r) => STAFF_PORTAL_ROLES.includes(r));
  }, [portalRoles]);

  // School admins (tenant admins) can access everything
  const canAccessDashboard = isSchoolAdmin || isStaff;

  useEffect(() => {
    if (!requireStaff) return;
    if (tenantLoading || portalLoading) return;

    if (!isSignedIn) {
      navigate("/tenant/login", { replace: true });
      return;
    }

    // Signed-in but not staff/admin (e.g. parent/student) => block admin dashboard
    if (!canAccessDashboard) {
      navigate(getDefaultPortalRedirect(portalRoles), { replace: true });
    }
  }, [isSignedIn, canAccessDashboard, navigate, portalLoading, portalRoles, requireStaff, tenantLoading]);

  if (requireStaff && (tenantLoading || portalLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (requireStaff && (!isSignedIn || !canAccessDashboard)) {
    return null;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col w-full">
          <Header />
          <main className="flex-1 p-6 md:p-8">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
