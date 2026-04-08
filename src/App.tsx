import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { DashboardLayout } from "./components/DashboardLayout";
import { PortalLayout } from "./components/PortalLayout";
import { OfflineIndicator, PWAUpdatePrompt, PWAInstallPrompt } from "@/components/pwa";
import { OfflineProvider } from "@/contexts/OfflineContext";
import { ActiveSchoolProvider } from "@/contexts/ActiveSchoolContext";
import { initBackgroundSync, onSyncEvent } from "@/lib/background-sync";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Alumni from "./pages/Alumni";
import ChatPage from "./pages/Chat";
import { SettingsProvider, SettingsPage } from "./modules/settings";
import { ThemeProvider } from "./contexts/ThemeContext";
import { BackupProvider, BackupsPage } from "./modules/backups";
import { CustomizationProvider, CustomizationPage } from "./modules/customization";
import { PaymentGatewayProvider, PaymentGatewayPage } from "./modules/payment-gateway";
import LogoManagerPage from "./modules/logo-manager/pages/LogoManagerPage";
import { NotificationProvider, NotificationPage } from "./modules/notifications";
import UserRegistration from "./pages/user-management/UserRegistration";
import StaffDocumentation from "./pages/user-management/StaffDocumentation";
import UserActivityMonitoring from "./pages/user-management/UserActivityMonitoring";
import PasswordManagement from "./pages/user-management/PasswordManagement";
import PayrollManagement from "./pages/payroll/PayrollManagement";
import { ActivityTrackingProvider } from "@/contexts/ActivityTrackingContext";
import AssignmentDashboard from "@/modules/academic-modules/assignment-module/pages/Dashboard";
import { ExamDashboard } from "@/modules/academic-modules";
import { ResultsDashboard } from "@/modules/academic-modules";
import { DashboardHeader } from "./modules/academic-modules/section-module/components/DashboardHeader";
import TermSemester from "./modules/academic-modules/term-semester/pages/Index";
import SubjectModule from "./modules/academic-modules/subject-module/pages/Index";
import { StaffProvider } from "./modules/video conference/contexts/StaffContext";
import { ConferenceProvider } from "./modules/video conference/contexts/ConferenceContext";
// import Home from "./modules/video conference/pages/Home";
// import { AdminPanelPage, HomePage, VideoConferencePage } from "./modules/video conference";
import { CyberSentinelDashboard } from "./modules/cyber-sentinel";
import { SuperAdminAuthProvider, SuperAdminLogin, SuperAdminDashboard, SuperAdminSchools, SuperAdminSettings } from "./modules/super-admin";
import { TenantAuthProvider, TenantLogin, TenantDashboard } from "./modules/tenant";
import { CCTVPage } from "./modules/cctv-module";
import { AnnouncementPage } from "@/modules/announcements";
import HolidayAlertPage from "@/modules/announcements/pages/HolidayAlertPage";
import { SMSModule } from "@/modules/sms-module";
import { GoogleClassroomModule } from "@/modules/google-classroom";
import { CBTModule } from "@/modules/cbt-module";
import Analytics from "@/pages/Analytics";
import EasySignPage from "@/modules/easysign/pages/EasySignPage";
import QuickSearchPage from "@/modules/quick-search/pages/QuickSearchPage";

// --- video conference --- 
import Home from "./modules/video conference/pages/Home";
import AdminPanel from "@/modules/video conference/pages/AdminPanel";
import VideoConferences from "@/modules/video conference/pages/VideoConference";

import MultiRoleIndex from "@/modules/multi-role-management/pages/Index";
import Auth from "./pages/Auth";
import { MySchoolsOverview } from "@/components/schools/MySchoolsOverview";

import PromotionIndex from "./modules/promotion/pages/Index";
import DepartmentManagement from "./modules/department-management/pages/DepartmentManagement";
import GradesView from "./modules/promotion/pages/GradesView";
import { SchoolShopDashboard } from "./modules/school-shop";

import CoursesPage from './modules/academic-modules/e-learning/pages/Courses';
import DashboardPage from './modules/academic-modules/e-learning/pages/Dashboard';
import LiveClassesPage from './modules/academic-modules/e-learning/pages/LiveClasses';
import ProgressPage from './modules/academic-modules/e-learning/pages/Progress';
import ConfigurationPage from './modules/academic-modules/e-learning/pages/Configuration';

// --- E-LEARNING ROUTES ---
import ELearningIndex from "@/modules/academic-modules/e-learning/pages/Index";
import AddCourseLessons from "@/modules/academic-modules/e-learning/pages/AddCourseLessons";
import Courses from "@/modules/academic-modules/e-learning/pages/Courses";
import LiveClasses from "@/modules/academic-modules/e-learning/pages/LiveClasses";
import Progress from "@/modules/academic-modules/e-learning/pages/Progress";
import CourseDetail from "@/modules/academic-modules/e-learning/pages/CourseDetail";
import Configuration from "@/modules/academic-modules/e-learning/pages/Configuration";

// --- FInance --- 
import FeeIndex from "@/modules/finance & administration modules/fee-module/pages/Index";
import FeeNotFound from "@/modules/finance & administration modules/fee-module/pages/NotFound";
import { FeeTypeProvider } from "@/modules/finance & administration modules/fee-module/contexts/FeeTypeContext";
import InventoryIndex from "@/modules/finance & administration modules/inventory-assets-module/pages/Index";
import HostelIndex from "@/modules/finance & administration modules/hostel-boarding-module/pages/Index";
import TransportIndex from "@/modules/finance & administration modules/transport-module/pages/Index";
import ReceiptManagement from "@/modules/finance & administration modules/receipt-module/pages/Index";
import WalletPage from "@/modules/finance & administration modules/wallet-module/pages/Index";
import AdminWalletManagement from "@/modules/finance & administration modules/wallet-module/pages/AdminWalletManagement";


const FinanceRoutes = () => (
  <FeeTypeProvider>
    <Routes>
      <Route path="fee-management" element={<FeeIndex />} />
      <Route path="receipt-management" element={<ReceiptManagement />} />
      <Route path="inventory" element={<InventoryIndex />} />
      <Route path="hostel" element={<HostelIndex />} />
      <Route path="transport" element={<TransportIndex />} />
      <Route path="*" element={<FeeNotFound />} />
    </Routes>
  </FeeTypeProvider>
);




const ELearningRoutes = () => (
  <Routes>
    <Route path="academic/elearning" element={<ELearningIndex />} />
    <Route path="courses" element={<Courses />} />
    <Route path="courses/:id" element={<CourseDetail />} />
    <Route path="configuration" element={<Configuration />} />
    {/* <Route path="courses/:id" element={<CourseDetail />} />
    <Route path="add-lessons" element={<AddCourseLessons />} />
    <Route path="live-classes" element={<LiveClasses />} />
    <Route path="progress" element={<Progress />} />
    <Route path="settings" element={<Configuration />} />

    <Route path="*" element={<NotFound />} /> */}
  </Routes>
);


// --- REACT QUERY SETUP ---
const queryClient = new QueryClient();


// --- ADMINISTRATIVE MODULES ---
import {
  AdmissionEnrollmentPage,
  StudentAttendancePage,
  StudentDashboard,
  StudentClasses,
  StudentLogs,
  StudentList,
  StudentNotFound,
  StaffManagementPage,
} from "./modules/administratives";
import { StudentInfoProvider } from "./modules/administratives/students-information/contexts/StudentInfoContext";
import StudentListPage from "./modules/administratives/administrative-modules/pages/StudentListPage";
import ParentDatabasePage from "./modules/administratives/administrative-modules/pages/ParentDatabasePage";
import { EnrollmentProvider } from "./modules/administratives/administrative-modules/context/EnrollmentContext";
import { ParentProvider } from "./modules/administratives/administrative-modules/context/ParentContext";

// --- ACADEMIC MODULES ---
import {
  StudentsTimeTable,
  CurriculumPage,
  LessonPlanningDashboard,
  LessonPlansPage,
  LessonPlanningNotFound,
  WeeklyPlannerPage,
  StudentIndex,
  // SectionDashboard,
  SectionManagement,
  LibraryDashboard
} from "./modules/academic-modules";
import BrainGenieAI from "./pages/BrainGenieAI";
import ClassManagement from "./modules/academic-modules/class-module/pages/Index";

// --- USER PORTALS ---
import ParentPortalDashboard from "./modules/user-portals/parent-portal/pages/Index";
import { ParentPortalWithSidebar } from "./modules/user-portals/parent-portal/pages/ParentPortalWithSidebar";
import { ParentPortalProvider } from "./modules/user-portals/parent-portal/contexts/ParentPortalContext";
import StudentPortalDashboard from "./modules/user-portals/student-portal/pages/Index";
import { StudentPortalWithSidebar } from "./modules/user-portals/student-portal/pages/StudentPortalWithSidebar";
import { StudentPortalProvider } from "./modules/user-portals/student-portal/contexts/StudentPortalContext";
import TeacherPortalDashboard from "./modules/user-portals/teacher-portal/pages/Index";
import { TeacherPortalWithSidebar } from "./modules/user-portals/teacher-portal/pages/TeacherPortalWithSidebar";
import { TeacherPortalProvider } from "./modules/user-portals/teacher-portal/contexts/TeacherPortalContext";
import { PrincipalPortalWithSidebar } from "./modules/user-portals/principal-portal/pages/PrincipalPortalWithSidebar";
import { VicePrincipalPortalWithSidebar } from "./modules/user-portals/vice-principal-portal/pages/VicePrincipalPortalWithSidebar";
import { VicePrincipalPortalProvider } from "./modules/user-portals/vice-principal-portal/contexts/VicePrincipalPortalContext";
import { BursarPortalWithSidebar } from "./modules/user-portals/bursar-portal/pages/BursarPortalWithSidebar";
import { AccountantPortalWithSidebar } from "./modules/user-portals/accountant-portal/pages/AccountantPortalWithSidebar";
import AdmissionsPortalDashboard from "./modules/user-portals/admissions-portal/pages/Index";
import { AdmissionsPortalProvider } from "./modules/user-portals/admissions-portal/contexts/AdmissionsPortalContext";
import AcademicCoordinatorPortalDashboard from "./modules/user-portals/academic-coordinator-portal/pages/Index";
import { AcademicCoordinatorPortalProvider } from "./modules/user-portals/academic-coordinator-portal/contexts/AcademicCoordinatorPortalContext";
import ExaminationOfficerPortalDashboard from "./modules/user-portals/examination-officer-portal/pages/Index";
import { ExaminationOfficerPortalProvider } from "./modules/user-portals/examination-officer-portal/contexts/ExaminationOfficerPortalContext";
import HRPortalDashboard from "./modules/user-portals/hr-portal/pages/Index";
import { HRPortalProvider } from "./modules/user-portals/hr-portal/contexts/HRPortalContext";
import { MinistryPortalWithSidebar } from "./modules/user-portals/ministry-portal/pages/MinistryPortalWithSidebar";

// --- USER PORTAL AUTH ---
import { UserPortalAuthProvider, PortalLoginPage, PortalProtectedRoute } from "./modules/user-portals/shared";



// --- ADMIN ROUTES ---
const AdminRoutes = () => (
  <StudentInfoProvider>
    <ParentProvider>
      <EnrollmentProvider>
        <Routes>
          {/* Enrollment & Attendance */}
          <Route index element={<AdmissionEnrollmentPage />} />
          <Route path="admission" element={<AdmissionEnrollmentPage />} />
          
          <Route path="parent-database" element={<ParentDatabasePage />} />
          <Route path="attendance" element={<StudentAttendancePage />} />

          {/* Student Info Subroutes - provider is now at top level */}
          <Route path="student-info" element={<StudentDashboard />} />
          <Route path="student-info/classes" element={<StudentClasses />} />
          <Route path="student-info/logs" element={<StudentLogs />} />
          <Route path="student-info/list" element={<StudentList />} />
          <Route path="student-info/*" element={<StudentNotFound />} />

          {/* Staff Management */}
          <Route path="staff" element={<StaffManagementPage />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </EnrollmentProvider>
    </ParentProvider>
  </StudentInfoProvider>
);

// --- ACADEMIC ROUTES ---
const AcademicRoutes = () => (
  <Routes>
    <Route index element={<StudentsTimeTable />} />
    <Route path="timetable" element={<StudentsTimeTable />} />
    <Route path="braingenie" element={<BrainGenieAI />} />

    {/* Lesson Planning & Curriculum */}
    <Route path="lesson-planning" element={<LessonPlanningDashboard />} />
    <Route path="lesson-planning/lesson-plans" element={<LessonPlansPage />} />
    <Route path="lesson-planning/curriculum" element={<CurriculumPage />} />
    <Route path="lesson-planning/weekly" element={<WeeklyPlannerPage />} />
    <Route path="lesson-planning/index" element={<StudentIndex />} />
    <Route path="lesson-planning/*" element={<LessonPlanningNotFound />} />
    <Route path="assignments" element={<AssignmentDashboard />} />

    {/* --- Exam Module --- */}
    <Route path="exams" element={<ExamDashboard />} />

    {/* --- Library Module --- */}
    <Route path="library" element={<LibraryDashboard />} />

    {/* --- Result Management Module --- */}
    <Route path="results" element={<ResultsDashboard />} />


    <Route path="sections/*" element={<Routes>

      {/* The Section Dashboard (e.g., /academic/section) */}
      {/* <Route path="/" element={<SectionDashboard />} />  */}

      {/* The Section List/Management Page (e.g., /academic/section/manage) */}
      <Route path="/" element={<SectionManagement />} />

    </Routes>} />

    <Route path="terms" element={<TermSemester />} />
    <Route path="subjects" element={<SubjectModule />} />
    <Route path="classes" element={<ClassManagement />} />

    <Route path="*" element={<NotFound />} />
  </Routes>
);

// --- Video Conference --- 

const Conference = () => (
  <StaffProvider>
    <ConferenceProvider>
      <Routes>
        <Route index element={<Home />} />
        {/* <Route path="conference" element={<VideoConferencePage />} /> */}
        {/* <Route path="/" element={<VideoConferences />} /> */}
        <Route path="/admin" element={<AdminPanel />} />
        {/* <Route path="adminPanel" element={<AdminPanel />} /> */}
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ConferenceProvider>
  </StaffProvider>
);

// const Panel = () => {
//   <Routes>
//             <Route path="/admin" element={<AdminPanel />} />

//   </Routes>

// }


const CyberSentinel = () => {
  <Routes>
    <Route
      path="cybersentinel"
      element={<DashboardLayout><CyberSentinelDashboard /></DashboardLayout>}
    />
  </Routes>
}

const CCTVPages = () => {
  <Routes>
    <Route
      path="cybersentinel"
      element={<DashboardLayout><CCTVPage /></DashboardLayout>}
    />
  </Routes>
}

const Announcements = () => {
  <Routes>
    <Route
      path="/announcement*"
      element={<DashboardLayout><AnnouncementPage /></DashboardLayout>}
    />
  </Routes>
}

const MultiRole = () => {
  <Routes>
    <Route
      path="/multi-roles*"
      element={<DashboardLayout><MultiRoleIndex /></DashboardLayout>}
    />
  </Routes>
}




// const Promotion = () => (
//   <Routes>
//     <Route path="/promotion" element={<DashboardLayout><PromotionIndex /></DashboardLayout>} />


//   </Routes>
// );

// --- MAIN APP ---
const App = () => {
  // Initialize background sync on app load
  useEffect(() => {
    initBackgroundSync().then((success) => {
      if (success) {
        console.log('[App] Background sync initialized');

        // Listen for sync events from service worker
        const unsubscribe = onSyncEvent((event) => {
          console.log('[App] Sync event received:', event);
        });

        return () => unsubscribe();
      }
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
       <OfflineProvider>
        <ThemeProvider>
        <SettingsProvider>
          <BackupProvider>
            <CustomizationProvider>
              <PaymentGatewayProvider>
                <TooltipProvider>
                  <Toaster />
                  <Sonner />
                  <BrowserRouter>
                    <ActivityTrackingProvider>
                    <SuperAdminAuthProvider>
                    <TenantAuthProvider>
                    <ActiveSchoolProvider>
                    <UserPortalAuthProvider>
                    <Routes>
                      {/* --- UNIFIED AUTH PAGE --- */}
                      <Route path="/auth" element={<Auth />} />

                      {/* --- SUPER ADMIN ROUTES (Separate from Admin Dashboard) --- */}
                      <Route path="/super-admin/login" element={<SuperAdminLogin />} />
                      <Route path="/super-admin" element={<SuperAdminDashboard />} />
                      <Route path="/super-admin/schools" element={<SuperAdminSchools />} />
                      <Route path="/super-admin/settings" element={<SuperAdminSettings />} />

                      {/* --- TENANT ROUTES (School Users) --- */}
                      <Route path="/tenant/login" element={<TenantLogin />} />
                      <Route path="/tenant" element={<TenantDashboard />} />

                      {/* --- USER PORTAL LOGIN ROUTES --- */}
                      <Route path="/portal/:portalType/login" element={<PortalLoginPage />} />

                      {/* --- HOME --- */}
                      <Route path="/" element={<DashboardLayout><Index /></DashboardLayout>} />

                      {/* --- DIRECT ROUTES (accessible from outside the /academic module) --- */}
                      {[
                        { path: "/lesson-plans", element: <LessonPlansPage /> },
                        { path: "/planner", element: <WeeklyPlannerPage /> },
                        { path: "/curriculum", element: <CurriculumPage /> },
                      ].map(({ path, element }) => (
                        <Route
                          key={path}
                          path={path}
                          element={<DashboardLayout>{element}</DashboardLayout>}
                        />
                      ))}






                      {/* --- DIRECT ROUTES (accessible from outside the /academic module) --- */}
                      {[
                        { path: "/students", element: <StudentList /> },
                        { path: "/classes", element: <StudentClasses /> },
                        { path: "/logs", element: <StudentLogs /> },
                      ].map(({ path, element }) => (
                        <Route
                          key={path}
                          path={path}
                          element={<DashboardLayout>{element}</DashboardLayout>}
                        />
                      ))}


                      {/* --- MODULES --- */}
                      <Route path="/admin/*" element={<DashboardLayout><AdminRoutes /></DashboardLayout>} />
                      <Route path="/academic/*" element={<DashboardLayout><AcademicRoutes /></DashboardLayout>} />
                      <Route
                        path="/finance/*"
                        element={
                          <DashboardLayout>
                            <FinanceRoutes />
                          </DashboardLayout>
                        }
                      />

                      <Route path="/alumni/*" element={<DashboardLayout><Alumni /></DashboardLayout>} />
                      <Route path="/communication/chat/*" element={<DashboardLayout><ChatPage /></DashboardLayout>} />

                      {/* <Route path="video-conference/*" element={<DashboardLayout><Conference/></DashboardLayout>} /> */}
                      <Route path="video-conference/*" element={<DashboardLayout><Conference /></DashboardLayout>} />
                      {/* <Route path="/admin" element={<DashboardLayout><AdminPanel /></DashboardLayout>} /> */}
                      <Route path="/" element={<DashboardLayout><VideoConferences /></DashboardLayout>} />


                      <Route path="/cybersentinel" element={<DashboardLayout><CyberSentinelDashboard /></DashboardLayout>} />
                      <Route path="/cctv-monitoring/*" element={<DashboardLayout><CCTVPage /></DashboardLayout>} />
                      <Route path="/announcement" element={<DashboardLayout><AnnouncementPage /></DashboardLayout>} />
                      <Route path="/holiday-alert" element={<DashboardLayout><HolidayAlertPage /></DashboardLayout>} />
                      <Route path="/sms" element={<DashboardLayout><SMSModule /></DashboardLayout>} />
                      <Route path="/cbt" element={<DashboardLayout><CBTModule /></DashboardLayout>} />
                      <Route path="/google-classroom" element={<DashboardLayout><GoogleClassroomModule /></DashboardLayout>} />
                      <Route path="/multi-schools" element={<DashboardLayout><MySchoolsOverview /></DashboardLayout>} />
                      <Route path="/multi-roles" element={<DashboardLayout><MultiRoleIndex /></DashboardLayout>} />
                      <Route path="/promotion" element={<DashboardLayout><PromotionIndex /></DashboardLayout>} />
                      <Route path="/grades" element={<DashboardLayout><GradesView /></DashboardLayout>} />
                      <Route path="/school-shop" element={<DashboardLayout><SchoolShopDashboard /></DashboardLayout>} />
                      <Route path="/logo-manager" element={<DashboardLayout><LogoManagerPage /></DashboardLayout>} />
                      <Route path="/analytics" element={<DashboardLayout><Analytics /></DashboardLayout>} />
                      <Route path="/easysign" element={<DashboardLayout><EasySignPage /></DashboardLayout>} />
                      <Route path="/quick-search" element={<DashboardLayout><QuickSearchPage /></DashboardLayout>} />
                      <Route path="/wallet" element={<DashboardLayout><WalletPage /></DashboardLayout>} />
                      <Route path="/wallet/admin" element={<DashboardLayout><AdminWalletManagement /></DashboardLayout>} />
                      <Route path="/payment-gateway" element={<DashboardLayout><PaymentGatewayPage /></DashboardLayout>} />
                      <Route path="/payment-gateways" element={<DashboardLayout><PaymentGatewayPage /></DashboardLayout>} />
                      <Route path="/notifications" element={<DashboardLayout><NotificationProvider><NotificationPage /></NotificationProvider></DashboardLayout>} />
                      <Route path="/departments" element={<DashboardLayout><DepartmentManagement /></DashboardLayout>} />

                      {/* User Management */}
                      <Route path="/user-management/registration" element={<DashboardLayout><UserRegistration /></DashboardLayout>} />
                      <Route path="/user-management/staff-documentation" element={<DashboardLayout><StaffDocumentation /></DashboardLayout>} />
                      <Route path="/user-management/activity" element={<DashboardLayout><UserActivityMonitoring /></DashboardLayout>} />
                      <Route path="/user-management/passwords" element={<DashboardLayout><PasswordManagement /></DashboardLayout>} />
                      <Route path="/payroll-management" element={<DashboardLayout><PayrollManagement /></DashboardLayout>} />

                      {/* User Portals - Protected by PortalProtectedRoute */}
                      <Route path="/communication/parent-portal" element={
                        <PortalProtectedRoute requiredRole="parent">
                          <ParentPortalWithSidebar />
                        </PortalProtectedRoute>
                      } />

                      <Route path="/communication/student-portal" element={
                        <PortalProtectedRoute requiredRole="student">
                          <StudentPortalWithSidebar />
                        </PortalProtectedRoute>
                      } />

                      <Route path="/communication/teacher-portal" element={
                        <PortalProtectedRoute requiredRole="teacher">
                          <TeacherPortalWithSidebar />
                        </PortalProtectedRoute>
                      } />

                      <Route path="/admin/principal-portal" element={
                        <PortalProtectedRoute requiredRole="principal">
                          <PrincipalPortalWithSidebar />
                        </PortalProtectedRoute>
                      } />

                      <Route path="/admin/vice-principal-portal" element={
                        <PortalProtectedRoute requiredRole="vice_principal">
                          <VicePrincipalPortalWithSidebar />
                        </PortalProtectedRoute>
                      } />

                      <Route path="/finance/bursar-portal" element={
                        <PortalProtectedRoute requiredRole="bursar">
                          <BursarPortalWithSidebar />
                        </PortalProtectedRoute>
                      } />

                      <Route path="/finance/accountant-portal" element={
                        <PortalProtectedRoute requiredRole="accountant">
                          <AccountantPortalWithSidebar />
                        </PortalProtectedRoute>
                      } />

                      <Route path="/finance/accounting" element={
                        <DashboardLayout requireStaff={false}>
                          <AccountantPortalWithSidebar />
                        </DashboardLayout>
                      } />

                      <Route path="/admin/admissions-portal" element={
                        <PortalProtectedRoute requiredRole="admin">
                          <DashboardLayout requireStaff={false}>
                            <AdmissionsPortalProvider>
                              <AdmissionsPortalDashboard />
                            </AdmissionsPortalProvider>
                          </DashboardLayout>
                        </PortalProtectedRoute>
                      } />

                      <Route path="/admin/academic-coordinator-portal" element={
                        <PortalProtectedRoute requiredRole="hod">
                          <DashboardLayout requireStaff={false}>
                            <AcademicCoordinatorPortalProvider>
                              <AcademicCoordinatorPortalDashboard />
                            </AcademicCoordinatorPortalProvider>
                          </DashboardLayout>
                        </PortalProtectedRoute>
                      } />

                      <Route path="/admin/examination-officer-portal" element={
                        <PortalProtectedRoute requiredRole="examination_officer">
                          <DashboardLayout requireStaff={false}>
                            <ExaminationOfficerPortalProvider>
                              <ExaminationOfficerPortalDashboard />
                            </ExaminationOfficerPortalProvider>
                          </DashboardLayout>
                        </PortalProtectedRoute>
                      } />

                      <Route path="/admin/hr-portal" element={
                        <PortalProtectedRoute requiredRole="hr">
                          <DashboardLayout requireStaff={false}>
                            <HRPortalProvider>
                              <HRPortalDashboard />
                            </HRPortalProvider>
                          </DashboardLayout>
                        </PortalProtectedRoute>
                      } />

                      <Route path="/admin/ministry-portal" element={
                        <PortalProtectedRoute requiredRole="ministry_of_education">
                          <MinistryPortalWithSidebar />
                        </PortalProtectedRoute>
                      } />

                      <Route path="academic/elearning/" element={<DashboardLayout><ELearningIndex /></DashboardLayout>
                      } />

                      <Route path="courses" element={<DashboardLayout><Courses /></DashboardLayout>} />
                      <Route path="courses/:id" element={<DashboardLayout><CourseDetail /></DashboardLayout>} />
                      <Route path="configuration" element={<DashboardLayout><Configuration /></DashboardLayout>} />
                      <Route path="/courses" element={<DashboardLayout><CoursesPage /></DashboardLayout>} />
                      <Route path="/dashboard" element={<DashboardLayout><DashboardPage /></DashboardLayout>} />
                      <Route path="/live-classes" element={<DashboardLayout><LiveClassesPage /></DashboardLayout>} />
                      <Route path="/progress" element={<DashboardLayout><ProgressPage /></DashboardLayout>} />
                      <Route path="/configuration" element={<DashboardLayout><ConfigurationPage /></DashboardLayout>} />

                      {/* Settings */}
                      <Route path="/settings" element={<DashboardLayout><SettingsPage /></DashboardLayout>} />

                      {/* Backups */}
                      <Route path="/backups" element={<DashboardLayout><BackupsPage /></DashboardLayout>} />

                      {/* Customization */}
                      <Route path="/customize" element={<DashboardLayout><CustomizationPage /></DashboardLayout>} />

                    </Routes>
                    </UserPortalAuthProvider>
                    </ActiveSchoolProvider>
                    </TenantAuthProvider>
                    </SuperAdminAuthProvider>
                    </ActivityTrackingProvider>
                  </BrowserRouter>
                  <OfflineIndicator />
                  <PWAUpdatePrompt />
                  <PWAInstallPrompt />
                </TooltipProvider>
              </PaymentGatewayProvider>
            </CustomizationProvider>
          </BackupProvider>
        </SettingsProvider>
        </ThemeProvider>
      </OfflineProvider>
    </QueryClientProvider>
  );
};

export default App;
