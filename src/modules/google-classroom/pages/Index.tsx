import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GoogleClassroomProvider, useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { DashboardOverview } from '../components/DashboardOverview';
import { ClassList } from '../components/ClassList';
import { CourseDetail } from '../components/CourseDetail';
import { CourseworkManager } from '../components/CourseworkManager';
import { SubmissionsManager } from '../components/SubmissionsManager';
import { AnnouncementManager } from '../components/AnnouncementManager';
import { ReportsView } from '../components/ReportsView';
import { LayoutDashboard, BookOpen, FileText, ClipboardCheck, Megaphone, BarChart3, Loader2 } from 'lucide-react';

function GoogleClassroomContent() {
  const { selectedCourse, db } = useGoogleClassroom();

  if (db.loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (selectedCourse) {
    return (
      <div className="p-6">
        <CourseDetail />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Google Classroom</h1>
        <p className="text-muted-foreground mt-1">Manage your classes, assignments, and grades</p>
      </div>

      <Tabs defaultValue="dashboard">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="dashboard" className="flex items-center gap-1.5 text-xs">
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">Dashboard</span>
          </TabsTrigger>
          <TabsTrigger value="classes" className="flex items-center gap-1.5 text-xs">
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Classes</span>
          </TabsTrigger>
          <TabsTrigger value="assignments" className="flex items-center gap-1.5 text-xs">
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">Assignments</span>
          </TabsTrigger>
          <TabsTrigger value="submissions" className="flex items-center gap-1.5 text-xs">
            <ClipboardCheck className="w-4 h-4" />
            <span className="hidden sm:inline">Submissions</span>
          </TabsTrigger>
          <TabsTrigger value="announcements" className="flex items-center gap-1.5 text-xs">
            <Megaphone className="w-4 h-4" />
            <span className="hidden sm:inline">Announcements</span>
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-1.5 text-xs">
            <BarChart3 className="w-4 h-4" />
            <span className="hidden sm:inline">Reports</span>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="dashboard" className="mt-6"><DashboardOverview /></TabsContent>
        <TabsContent value="classes" className="mt-6"><ClassList /></TabsContent>
        <TabsContent value="assignments" className="mt-6"><CourseworkManager /></TabsContent>
        <TabsContent value="submissions" className="mt-6"><SubmissionsManager /></TabsContent>
        <TabsContent value="announcements" className="mt-6"><AnnouncementManager /></TabsContent>
        <TabsContent value="reports" className="mt-6"><ReportsView /></TabsContent>
      </Tabs>
    </div>
  );
}

export default function GoogleClassroomModule() {
  return (
    <GoogleClassroomProvider>
      <GoogleClassroomContent />
    </GoogleClassroomProvider>
  );
}
