import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { DashboardLayout } from "./components/DashboardLayout";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { AdmissionEnrollmentPage, StudentAttendancePage, StudentDashboard, StudentClasses, StudentLogs, StudentList, StudentNotFound, StaffManagementPage } from "./modules/administratives";
import { StudentsTimeTable } from "./modules/academic-modules/timetable-module";


const queryClient = new QueryClient();

// --- ADMIN ROUTES SUBCOMPONENT ---
const AdminRoutes = () => (
  <Routes>
    <Route path="/" element={<AdmissionEnrollmentPage />} />
    <Route path="admission" element={<AdmissionEnrollmentPage />} />
    <Route path="attendance" element={<StudentAttendancePage />} />
    

    {/* --- Student Information Subroutes --- */}
    <Route path="student-info" element={<StudentDashboard />} />
    <Route path="student-info/classes" element={<StudentClasses />} />
    <Route path="student-info/logs" element={<StudentLogs />} />
    <Route path="student-info/list" element={<StudentList />} />
    <Route path="student-info/*" element={<StudentNotFound />} />


    {/* --- Staff Management Subroutes ---  */}
    <Route path="staff" element={<StaffManagementPage />} />

    
    <Route path="*" element={<NotFound />} />

    
  </Routes>
);

// --- ACADEMIC ROUTES ---
const AcademicRoutes = () => (
  <Routes>
    <Route path="/" element={<StudentsTimeTable />} />
    <Route path="timetable" element={<StudentsTimeTable />} />
    {/* <Route path="results" element={<div>Results Management Page</div>} />
    <Route path="subjects" element={<div>Subjects Management Page</div>} /> */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);




// --- MAIN APP ---
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardLayout><Index /></DashboardLayout>} />

          {/* Modules */}
          <Route path="/admin/*" element={<DashboardLayout><AdminRoutes /></DashboardLayout>} />
          <Route path="/academic/*" element={<DashboardLayout><AcademicRoutes /></DashboardLayout>} />
          <Route path="/finance/*" element={<DashboardLayout><div>Finance Module</div></DashboardLayout>} />

          
          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
