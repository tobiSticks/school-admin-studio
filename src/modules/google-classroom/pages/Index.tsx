import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GoogleClassroomProvider, useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { GoogleAuth } from '../components/GoogleAuth';
import { ClassList } from '../components/ClassList';
import { CourseDetail } from '../components/CourseDetail';
import { SyncManager } from '../components/SyncManager';
import { BookOpen, RefreshCw, Settings } from 'lucide-react';

function GoogleClassroomContent() {
  const { connectionStatus, selectedCourse } = useGoogleClassroom();

  if (connectionStatus !== 'connected') {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Google Classroom</h1>
        <div className="max-w-md">
          <GoogleAuth />
        </div>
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
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Google Classroom</h1>
        <GoogleAuth />
      </div>

      <Tabs defaultValue="classes">
        <TabsList>
          <TabsTrigger value="classes" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />Classes
          </TabsTrigger>
          <TabsTrigger value="sync" className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4" />Two-Way Sync
          </TabsTrigger>
        </TabsList>
        <TabsContent value="classes" className="mt-6"><ClassList /></TabsContent>
        <TabsContent value="sync" className="mt-6"><SyncManager /></TabsContent>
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
