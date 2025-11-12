import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { DashboardLayout } from "./components/DashboardLayout";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Alumni from "./pages/Alumni";
import AssignmentDashboard from "@/modules/academic-modules/assignment-module/pages/Dashboard";
import { ExamDashboard } from "@/modules/academic-modules";
import { ResultsDashboard } from "@/modules/academic-modules";
import { DashboardHeader } from "./modules/academic-modules/section-module/components/DashboardHeader"; 
import TermSemester from "./modules/academic-modules/term-semester/pages/Index";
import SubjectModule from "./modules/academic-modules/subject-module/pages/Index";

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
  SectionManagement
} from "./modules/academic-modules";
import BrainGenieAI from "./pages/BrainGenieAI";

// --- REACT QUERY SETUP ---
const queryClient = new QueryClient();



// --- ADMIN ROUTES ---
const AdminRoutes = () => (
  <Routes>
    {/* Enrollment & Attendance */}
    <Route index element={<AdmissionEnrollmentPage />} />
    <Route path="admission" element={<AdmissionEnrollmentPage />} />
    <Route path="attendance" element={<StudentAttendancePage />} />

    {/* Student Info Subroutes */}
    <Route path="student-info" element={<StudentDashboard />} />
    <Route path="student-info/classes" element={<StudentClasses />} />
    <Route path="student-info/logs" element={<StudentLogs />} />
    <Route path="student-info/list" element={<StudentList />} />
    <Route path="student-info/*" element={<StudentNotFound />} />

    {/* Staff Management */}
    <Route path="staff" element={<StaffManagementPage />} />

    


    <Route path="*" element={<NotFound />} />
  </Routes>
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

    {/* --- Result Management Module --- */}
    <Route path="results" element={<ResultsDashboard />} />

    
    <Route path="sections/*" element={<Routes>
        
        {/* The Section Dashboard (e.g., /academic/section) */}
        {/* <Route path="/" element={<SectionDashboard />} />  */}
        
        {/* The Section List/Management Page (e.g., /academic/section/manage) */}
        <Route path="/" element={<SectionManagement />} /> 
    
    </Routes>} />

    <Route path="terms" element={<TermSemester/>}/>
    <Route path="subjects" element={<SubjectModule/>}/>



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
          <Route path="/finance/*" element={<DashboardLayout><div>Finance Module</div></DashboardLayout>} />
          <Route path="/alumni" element={<DashboardLayout><Alumni /></DashboardLayout>} />

          {/* --- 404 --- */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
