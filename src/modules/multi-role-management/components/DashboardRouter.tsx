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

// New Portal Imports
import VicePrincipalPortalDashboard from "@/modules/user-portals/vice-principal-portal/pages/Index";
import { VicePrincipalPortalProvider } from "@/modules/user-portals/vice-principal-portal/contexts/VicePrincipalPortalContext";
import BursarPortalDashboard from "@/modules/user-portals/bursar-portal/pages/Index";
import { BursarPortalProvider } from "@/modules/user-portals/bursar-portal/contexts/BursarPortalContext";
import AccountantPortalDashboard from "@/modules/user-portals/accountant-portal/pages/Index";
import { AccountantPortalProvider } from "@/modules/user-portals/accountant-portal/contexts/AccountantPortalContext";
import AdmissionsPortalDashboard from "@/modules/user-portals/admissions-portal/pages/Index";
import { AdmissionsPortalProvider } from "@/modules/user-portals/admissions-portal/contexts/AdmissionsPortalContext";
import AcademicCoordinatorPortalDashboard from "@/modules/user-portals/academic-coordinator-portal/pages/Index";
import { AcademicCoordinatorPortalProvider } from "@/modules/user-portals/academic-coordinator-portal/contexts/AcademicCoordinatorPortalContext";
import ExaminationOfficerPortalDashboard from "@/modules/user-portals/examination-officer-portal/pages/Index";
import { ExaminationOfficerPortalProvider } from "@/modules/user-portals/examination-officer-portal/contexts/ExaminationOfficerPortalContext";
import HRPortalDashboard from "@/modules/user-portals/hr-portal/pages/Index";
import { HRPortalProvider } from "@/modules/user-portals/hr-portal/contexts/HRPortalContext";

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
        return <BursarPortalProvider><BursarPortalDashboard /></BursarPortalProvider>;
      case 'accountant':
        return <AccountantPortalProvider><AccountantPortalDashboard /></AccountantPortalProvider>;
      case 'teacher':
        return <TeacherDashboard />;
      case 'librarian':
        return <LibrarianDashboard />;
      case 'hod':
        return <HODDashboard />;
      case 'principal':
        return <PrincipalDashboard />;
      case 'vice_principal':
        return <VicePrincipalPortalProvider><VicePrincipalPortalDashboard /></VicePrincipalPortalProvider>;
      case 'admissions_officer':
        return <AdmissionsPortalProvider><AdmissionsPortalDashboard /></AdmissionsPortalProvider>;
      case 'academic_coordinator':
        return <AcademicCoordinatorPortalProvider><AcademicCoordinatorPortalDashboard /></AcademicCoordinatorPortalProvider>;
      case 'examination_officer':
        return <ExaminationOfficerPortalProvider><ExaminationOfficerPortalDashboard /></ExaminationOfficerPortalProvider>;
      case 'hr_officer':
        return <HRPortalProvider><HRPortalDashboard /></HRPortalProvider>;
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
