import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { Plus, FileText, Clock, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface Props { courseId?: string; }

export function CourseworkManager({ courseId }: Props) {
  const { db } = useGoogleClassroom();
  const { coursework, courses, createCoursework, updateCoursework, deleteCoursework } = db;
  const [isOpen, setIsOpen] = useState(false);
  const [filterCourse, setFilterCourse] = useState(courseId || 'all');
  const [newCw, setNewCw] = useState({ title: '', description: '', max_points: 100, work_type: 'assignment', state: 'draft', due_date: '', course_id: courseId || '' });

  const filtered = coursework.filter(cw => {
    if (cw.state === 'deleted') return false;
    if (courseId) return cw.course_id === courseId;
    if (filterCourse !== 'all') return cw.course_id === filterCourse;
    return true;
  });

  const getCourseName = (id: string) => courses.find(c => c.id === id)?.name || '';

  const handleCreate = async () => {
    const targetCourseId = courseId || newCw.course_id;
    if (!targetCourseId || !newCw.title.trim()) return;
    await createCoursework({
      course_id: targetCourseId,
      title: newCw.title,
      description: newCw.description,
      max_points: newCw.max_points,
      work_type: newCw.work_type,
      state: newCw.state,
      due_date: newCw.due_date || undefined,
    });
    setNewCw({ title: '', description: '', max_points: 100, work_type: 'assignment', state: 'draft', due_date: '', course_id: courseId || '' });
    setIsOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center gap-4">
        <h3 className="text-lg font-semibold">Assignments</h3>
        <div className="flex gap-2">
          {!courseId && (
            <Select value={filterCourse} onValueChange={setFilterCourse}>
              <SelectTrigger className="w-[200px]"><SelectValue placeholder="Filter by class" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {courses.filter(c => c.course_state === 'active').map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" />Create</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Assignment</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                {!courseId && (
                  <div className="space-y-2">
                    <Label>Class *</Label>
                    <Select value={newCw.course_id} onValueChange={(v) => setNewCw({...newCw, course_id: v})}>
                      <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                      <SelectContent>
                        {courses.filter(c => c.course_state === 'active').map(c => (
                          <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-2"><Label>Title *</Label><Input value={newCw.title} onChange={(e) => setNewCw({...newCw, title: e.target.value})} /></div>
                <div className="space-y-2"><Label>Description</Label><Textarea value={newCw.description} onChange={(e) => setNewCw({...newCw, description: e.target.value})} /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Max Points</Label><Input type="number" value={newCw.max_points} onChange={(e) => setNewCw({...newCw, max_points: parseInt(e.target.value) || 100})} /></div>
                  <div className="space-y-2"><Label>Due Date</Label><Input type="date" value={newCw.due_date} onChange={(e) => setNewCw({...newCw, due_date: e.target.value})} /></div>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={newCw.state} onValueChange={(v) => setNewCw({...newCw, state: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button onClick={handleCreate}>Create</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <ScrollArea className="h-[500px]">
        <div className="space-y-3">
          {filtered.map((cw) => (
            <Card key={cw.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="font-medium">{cw.title}</span>
                      <Badge variant={cw.state === 'published' ? 'default' : 'secondary'}>{cw.state}</Badge>
                      {!courseId && <Badge variant="outline">{getCourseName(cw.course_id)}</Badge>}
                    </div>
                    {cw.description && <p className="text-sm text-muted-foreground">{cw.description}</p>}
                    <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                      <span>{cw.max_points} points</span>
                      {cw.due_date && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />Due {format(new Date(cw.due_date), 'MMM d, yyyy')}</span>}
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" onClick={() => updateCoursework(cw.id, { state: cw.state === 'draft' ? 'published' : 'draft' } as any)}>
                      {cw.state === 'draft' ? 'Publish' : 'Unpublish'}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteCoursework(cw.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {filtered.length === 0 && <p className="text-center text-muted-foreground py-8">No assignments yet</p>}
        </div>
      </ScrollArea>
    </div>
  );
}
