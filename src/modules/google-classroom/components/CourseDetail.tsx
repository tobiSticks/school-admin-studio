import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { CourseworkManager } from './CourseworkManager';
import { MaterialsManager } from './MaterialsManager';
import { AnnouncementManager } from './AnnouncementManager';
import { GradeBookView } from './GradeBookView';
import { StudentInviteDialog } from './StudentInviteDialog';
import { ArrowLeft, Users, BookOpen, Megaphone, FileText, Settings, GraduationCap, Copy, Mail, Trash2, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function CourseDetail() {
  const { selectedCourse, selectCourse, db } = useGoogleClassroom();
  const { students, coursework, announcements, materials, removeStudent } = db;
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('stream');

  if (!selectedCourse) return null;

  const courseStudents = students.filter(s => s.course_id === selectedCourse.id);
  const courseCoursework = coursework.filter(cw => cw.course_id === selectedCourse.id && cw.state !== 'deleted');
  const courseAnnouncements = announcements.filter(a => a.course_id === selectedCourse.id && a.state !== 'deleted');
  const courseMaterials = materials.filter(m => m.course_id === selectedCourse.id && m.state !== 'deleted');

  const copyEnrollmentCode = () => {
    if (selectedCourse.enrollment_code) {
      navigator.clipboard.writeText(selectedCourse.enrollment_code);
      toast({ title: 'Copied', description: 'Enrollment code copied to clipboard' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" onClick={() => selectCourse(null)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-2xl font-bold">{selectedCourse.name}</h2>
            <Badge variant={selectedCourse.course_state === 'active' ? 'default' : 'secondary'}>{selectedCourse.course_state}</Badge>
          </div>
          {selectedCourse.section && <p className="text-muted-foreground">Section {selectedCourse.section}</p>}
          {selectedCourse.description && <p className="text-sm text-muted-foreground mt-2">{selectedCourse.description}</p>}
        </div>
        <div className="flex gap-2">
          {selectedCourse.enrollment_code && (
            <Button variant="outline" size="sm" onClick={copyEnrollmentCode}>
              <Copy className="w-4 h-4 mr-2" />{selectedCourse.enrollment_code}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xl font-bold">{courseStudents.length}</p>
              <p className="text-xs text-muted-foreground">Students</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xl font-bold">{courseCoursework.length}</p>
              <p className="text-xs text-muted-foreground">Assignments</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Megaphone className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xl font-bold">{courseAnnouncements.length}</p>
              <p className="text-xs text-muted-foreground">Announcements</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <FileText className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xl font-bold">{courseMaterials.length}</p>
              <p className="text-xs text-muted-foreground">Materials</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="stream">Stream</TabsTrigger>
          <TabsTrigger value="coursework">Coursework</TabsTrigger>
          <TabsTrigger value="people">People</TabsTrigger>
          <TabsTrigger value="materials">Materials</TabsTrigger>
          <TabsTrigger value="grades">Grades</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="stream" className="mt-6">
          <AnnouncementManager courseId={selectedCourse.id} />
        </TabsContent>

        <TabsContent value="coursework" className="mt-6">
          <CourseworkManager courseId={selectedCourse.id} />
        </TabsContent>

        <TabsContent value="people" className="mt-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2"><Users className="w-5 h-5" />Students</CardTitle>
                  <CardDescription>{courseStudents.length} student(s) enrolled</CardDescription>
                </div>
                <StudentInviteDialog courseId={selectedCourse.id} />
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {courseStudents.map((student) => (
                    <div key={student.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium text-primary">
                        {student.student_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{student.student_name}</p>
                        <p className="text-sm text-muted-foreground truncate">{student.student_email}</p>
                      </div>
                      {student.student_email && (
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => window.open(`mailto:${student.student_email}`)}>
                          <Mail className="w-4 h-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeStudent(student.id, selectedCourse.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                  {courseStudents.length === 0 && <p className="text-center text-muted-foreground py-8">No students enrolled. Use the invite button to add students.</p>}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="materials" className="mt-6">
          <MaterialsManager courseId={selectedCourse.id} />
        </TabsContent>

        <TabsContent value="grades" className="mt-6">
          <GradeBookView courseId={selectedCourse.id} />
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Settings className="w-5 h-5" />Class Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-sm font-medium mb-1">Class Name</p><p className="text-muted-foreground">{selectedCourse.name}</p></div>
                <div><p className="text-sm font-medium mb-1">Section</p><p className="text-muted-foreground">{selectedCourse.section || 'Not set'}</p></div>
                <div><p className="text-sm font-medium mb-1">Room</p><p className="text-muted-foreground">{selectedCourse.room || 'Not set'}</p></div>
                <div><p className="text-sm font-medium mb-1">Enrollment Code</p>
                  <div className="flex items-center gap-2">
                    <code className="bg-muted px-2 py-1 rounded font-mono text-sm">{selectedCourse.enrollment_code || 'None'}</code>
                    {selectedCourse.enrollment_code && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copyEnrollmentCode}><Copy className="w-3 h-3" /></Button>
                    )}
                  </div>
                </div>
              </div>
              <div className="pt-4 border-t">
                <p className="text-sm font-medium mb-1">Description</p>
                <p className="text-muted-foreground">{selectedCourse.description || 'No description'}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
