import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { CourseworkManager } from './CourseworkManager';
import { MaterialsManager } from './MaterialsManager';
import { AnnouncementManager } from './AnnouncementManager';
import { 
  ArrowLeft, 
  Users, 
  BookOpen, 
  Megaphone, 
  FileText, 
  Settings,
  ExternalLink,
  GraduationCap,
  Copy,
  Mail,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function CourseDetail() {
  const { 
    selectedCourse, 
    selectCourse, 
    students, 
    teachers,
    coursework,
    announcements,
    materials,
  } = useGoogleClassroom();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('stream');

  if (!selectedCourse) return null;

  const courseStudents = students.filter(s => s.courseId === selectedCourse.id);
  const courseTeachers = teachers.filter(t => t.courseId === selectedCourse.id);
  const courseCoursework = coursework.filter(cw => cw.courseId === selectedCourse.id && cw.state !== 'DELETED');
  const courseAnnouncements = announcements.filter(a => a.courseId === selectedCourse.id && a.state !== 'DELETED');
  const courseMaterials = materials.filter(m => m.courseId === selectedCourse.id && m.state !== 'DELETED');

  const copyEnrollmentCode = () => {
    if (selectedCourse.enrollmentCode) {
      navigator.clipboard.writeText(selectedCourse.enrollmentCode);
      toast({ title: 'Copied', description: 'Enrollment code copied to clipboard' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" onClick={() => selectCourse(null)}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-2xl font-bold">{selectedCourse.name}</h2>
            <Badge variant="outline">
              {selectedCourse.courseState}
            </Badge>
          </div>
          {selectedCourse.section && (
            <p className="text-muted-foreground">Section {selectedCourse.section}</p>
          )}
          {selectedCourse.description && (
            <p className="text-sm text-muted-foreground mt-2">{selectedCourse.description}</p>
          )}
        </div>
        <div className="flex gap-2">
          {selectedCourse.enrollmentCode && (
            <Button variant="outline" size="sm" onClick={copyEnrollmentCode}>
              <Copy className="w-4 h-4 mr-2" />
              {selectedCourse.enrollmentCode}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => window.open(selectedCourse.alternateLink, '_blank')}>
            <ExternalLink className="w-4 h-4 mr-2" />
            Open in Classroom
          </Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Users className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-xl font-bold">{selectedCourse.studentCount}</p>
              <p className="text-xs text-muted-foreground">Students</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <GraduationCap className="w-5 h-5 text-purple-600" />
            <div>
              <p className="text-xl font-bold">{selectedCourse.teacherCount}</p>
              <p className="text-xs text-muted-foreground">Teachers</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-green-600" />
            <div>
              <p className="text-xl font-bold">{courseCoursework.length}</p>
              <p className="text-xs text-muted-foreground">Assignments</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <Megaphone className="w-5 h-5 text-orange-600" />
            <div>
              <p className="text-xl font-bold">{courseAnnouncements.length}</p>
              <p className="text-xs text-muted-foreground">Announcements</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <FileText className="w-5 h-5 text-cyan-600" />
            <div>
              <p className="text-xl font-bold">{courseMaterials.length}</p>
              <p className="text-xs text-muted-foreground">Materials</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="stream">Stream</TabsTrigger>
          <TabsTrigger value="coursework">Coursework</TabsTrigger>
          <TabsTrigger value="people">People</TabsTrigger>
          <TabsTrigger value="materials">Materials</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="stream" className="mt-6">
          <AnnouncementManager courseId={selectedCourse.id} />
        </TabsContent>

        <TabsContent value="coursework" className="mt-6">
          <CourseworkManager courseId={selectedCourse.id} />
        </TabsContent>

        <TabsContent value="people" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Teachers */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  Teachers
                </CardTitle>
                <CardDescription>{courseTeachers.length} teacher(s) in this class</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {courseTeachers.map((teacher) => (
                      <div key={teacher.userId} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <Avatar>
                          <AvatarImage src={teacher.profile.photoUrl} />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {teacher.profile.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{teacher.profile.name}</p>
                          <p className="text-sm text-muted-foreground truncate">{teacher.profile.emailAddress}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => window.open(`mailto:${teacher.profile.emailAddress}`)}>
                          <Mail className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    {courseTeachers.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">No teachers assigned</p>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Students */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Students
                </CardTitle>
                <CardDescription>{courseStudents.length} student(s) enrolled</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {courseStudents.map((student) => (
                      <div key={student.userId} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                        <Avatar>
                          <AvatarImage src={student.profile.photoUrl} />
                          <AvatarFallback>
                            {student.profile.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{student.profile.name}</p>
                          <p className="text-sm text-muted-foreground truncate">{student.profile.emailAddress}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => window.open(`mailto:${student.profile.emailAddress}`)}>
                          <Mail className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    {courseStudents.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">No students enrolled</p>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="materials" className="mt-6">
          <MaterialsManager courseId={selectedCourse.id} />
        </TabsContent>

        <TabsContent value="settings" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Class Settings
              </CardTitle>
              <CardDescription>Manage class settings and configuration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium mb-1">Class Name</p>
                  <p className="text-muted-foreground">{selectedCourse.name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Section</p>
                  <p className="text-muted-foreground">{selectedCourse.section || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Room</p>
                  <p className="text-muted-foreground">{selectedCourse.room || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Owner</p>
                  <p className="text-muted-foreground">{selectedCourse.ownerName}</p>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Enrollment Code</p>
                  <div className="flex items-center gap-2">
                    <code className="bg-muted px-2 py-1 rounded font-mono text-sm">
                      {selectedCourse.enrollmentCode || 'Disabled'}
                    </code>
                    {selectedCourse.enrollmentCode && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copyEnrollmentCode}>
                        <Copy className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">Status</p>
                  <Badge variant="outline">{selectedCourse.courseState}</Badge>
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
