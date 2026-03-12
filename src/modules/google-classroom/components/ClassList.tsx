import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { BookOpen, Users, Plus, Search, Archive, Copy, Clock, ChevronRight, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

export function ClassList() {
  const { db, selectCourse } = useGoogleClassroom();
  const { courses, createCourse, archiveCourse, deleteCourse } = db;
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({ name: '', section: '', description: '', room: '' });

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.section?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesArchived = showArchived ? true : course.course_state === 'active';
    return matchesSearch && matchesArchived;
  });

  const activeCourses = courses.filter(c => c.course_state === 'active');
  const archivedCourses = courses.filter(c => c.course_state === 'archived');
  const totalStudents = courses.reduce((sum, c) => sum + c.student_count, 0);

  const handleCreateCourse = async () => {
    if (!newCourse.name.trim()) {
      toast({ title: 'Error', description: 'Course name is required', variant: 'destructive' });
      return;
    }
    await createCourse(newCourse);
    setNewCourse({ name: '', section: '', description: '', room: '' });
    setIsCreateOpen(false);
  };

  const copyEnrollmentCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({ title: 'Copied', description: 'Enrollment code copied to clipboard' });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10"><BookOpen className="w-5 h-5 text-primary" /></div>
            <div>
              <p className="text-2xl font-bold">{activeCourses.length}</p>
              <p className="text-sm text-muted-foreground">Active Classes</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-secondary/50"><Users className="w-5 h-5 text-secondary-foreground" /></div>
            <div>
              <p className="text-2xl font-bold">{totalStudents}</p>
              <p className="text-sm text-muted-foreground">Total Students</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-muted"><Archive className="w-5 h-5 text-muted-foreground" /></div>
            <div>
              <p className="text-2xl font-bold">{archivedCourses.length}</p>
              <p className="text-sm text-muted-foreground">Archived</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search classes..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowArchived(!showArchived)}>
            <Archive className="w-4 h-4 mr-2" />{showArchived ? 'Hide' : 'Show'} Archived
          </Button>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm"><Plus className="w-4 h-4 mr-2" />Create Class</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Class</DialogTitle>
                <DialogDescription>Add a new class to your school</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2"><Label>Class Name *</Label><Input value={newCourse.name} onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })} placeholder="e.g., Mathematics - JSS1" /></div>
                <div className="space-y-2"><Label>Section</Label><Input value={newCourse.section} onChange={(e) => setNewCourse({ ...newCourse, section: e.target.value })} placeholder="e.g., A" /></div>
                <div className="space-y-2"><Label>Room</Label><Input value={newCourse.room} onChange={(e) => setNewCourse({ ...newCourse, room: e.target.value })} placeholder="e.g., Room 101" /></div>
                <div className="space-y-2"><Label>Description</Label><Textarea value={newCourse.description} onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })} rows={3} /></div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateCourse}>Create Class</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <ScrollArea className="h-[600px]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCourses.map((course) => (
            <Card key={course.id} className="cursor-pointer transition-all hover:shadow-md hover:border-primary/50" onClick={() => selectCourse(course.id)}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base truncate">{course.name}</CardTitle>
                    {course.section && <CardDescription className="truncate">Section {course.section}</CardDescription>}
                  </div>
                  <Badge variant={course.course_state === 'active' ? 'default' : 'secondary'}>{course.course_state}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {course.description && <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>}
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Users className="w-4 h-4" />{course.student_count} students</span>
                </div>
                {course.room && <p className="text-sm text-muted-foreground">📍 {course.room}</p>}
                {course.enrollment_code && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Code:</span>
                    <code className="text-xs bg-muted px-2 py-1 rounded font-mono">{course.enrollment_code}</code>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={(e) => { e.stopPropagation(); copyEnrollmentCode(course.enrollment_code); }}>
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />{format(new Date(course.updated_at), 'MMM d, yyyy')}
                  </span>
                  <div className="flex gap-1">
                    {course.course_state === 'active' && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); archiveCourse(course.id); }}>
                        <Archive className="w-3 h-3" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); deleteCourse(course.id); }}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); selectCourse(course.id); }}>
                      <ChevronRight className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {filteredCourses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">No classes found</p>
            <p className="text-sm text-muted-foreground">Create a new class to get started</p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
