// --- Time Table ---
export { default as StudentsTimeTable } from "./timetable-module/pages/index";

// --- Lesson Planning Curriculum ---
export { default as StudentIndex } from "./lesson-planning&curriculum/pages/Index";
export { default as LessonPlanningDashboard } from "./lesson-planning&curriculum/pages/Dashboard";
export { default as LessonPlansPage } from "./lesson-planning&curriculum/pages/LessonPlans";
export { default as CurriculumPage } from "./lesson-planning&curriculum/pages/Curriculum";
export { default as WeeklyPlannerPage } from "./lesson-planning&curriculum/pages/WeeklyPlanner";
export { default as LessonPlanningNotFound } from "./lesson-planning&curriculum/pages/NotFound";

// --- Exam-Grading Module ---
export { default as ExamDashboard } from "./exam-module/pages/Index";

// --- Results Module --- 
export { default as ResultsDashboard } from "./report-result-generation/pages/Index";

// ⭐️ CORRECTED EXPORTS FOR SECTION MODULE (Assuming pages are Indexs.tsx and Sections.tsx in the section-module/pages folder) ⭐️
// export { default as SectionDashboard } from "./section-module/pages/Index"; 
export { default as SectionManagement } from "./section-module/pages/Sections";
// Also export the Section-specific Header and Layout if needed globally, but we will use them locally for now.
