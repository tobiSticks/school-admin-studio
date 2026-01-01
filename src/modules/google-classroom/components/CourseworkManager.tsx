import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { Plus, FileText, Clock, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';

interface Props { courseId: string; }

export function CourseworkManager({ courseId }: Props) {
  const { coursework, submissions, createCoursework, updateCoursework } = useGoogleClassroom();
  const [isOpen, setIsOpen] = useState(false);
  const [newCw, setNewCw] = useState({ title: '', description: '', maxPoints: 100, workType: 'ASSIGNMENT' as const, state: 'DRAFT' as const });

  const courseCoursework = coursework.filter(cw => cw.courseId === courseId && cw.state !== 'DELETED');

  const handleCreate = async () => {
    await createCoursework({ ...newCw, courseId });
    setNewCw({ title: '', description: '', maxPoints: 100, workType: 'ASSIGNMENT', state: 'DRAFT' });
    setIsOpen(false);
  };

  const getStatusBadge = (cw: typeof coursework[0]) => {
    if (cw.syncStatus === 'synced') return <Badge className="bg-green-500/10 text-green-600"><CheckCircle className="w-3 h-3 mr-1" />Synced</Badge>;
    if (cw.syncStatus === 'pending') return <Badge className="bg-yellow-500/10 text-yellow-600"><RefreshCw className="w-3 h-3 mr-1" />Pending</Badge>;
    if (cw.syncStatus === 'conflict') return <Badge className="bg-red-500/10 text-red-600"><AlertCircle className="w-3 h-3 mr-1" />Conflict</Badge>;
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Assignments & Coursework</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" />Create Assignment</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create Assignment</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div><Label>Title</Label><Input value={newCw.title} onChange={(e) => setNewCw({...newCw, title: e.target.value})} placeholder="Assignment title" /></div>
              <div><Label>Description</Label><Textarea value={newCw.description} onChange={(e) => setNewCw({...newCw, description: e.target.value})} /></div>
              <div><Label>Max Points</Label><Input type="number" value={newCw.maxPoints} onChange={(e) => setNewCw({...newCw, maxPoints: parseInt(e.target.value)})} /></div>
              <div><Label>Status</Label>
                <Select value={newCw.state} onValueChange={(v: any) => setNewCw({...newCw, state: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="DRAFT">Draft</SelectItem><SelectItem value="PUBLISHED">Published</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button><Button onClick={handleCreate}>Create</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <ScrollArea className="h-[500px]">
        <div className="space-y-3">
          {courseCoursework.map((cw) => (
            <Card key={cw.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-primary" />
                      <span className="font-medium">{cw.title}</span>
                      <Badge variant="outline">{cw.state}</Badge>
                      {getStatusBadge(cw)}
                    </div>
                    {cw.description && <p className="text-sm text-muted-foreground">{cw.description}</p>}
                    <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                      {cw.maxPoints && <span>{cw.maxPoints} points</span>}
                      {cw.dueDate && <span className="flex items-center gap-1"><Clock className="w-3 h-3" />Due {cw.dueDate.month}/{cw.dueDate.day}/{cw.dueDate.year}</span>}
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => updateCoursework(cw.id, { state: cw.state === 'DRAFT' ? 'PUBLISHED' : 'DRAFT' })}>
                    {cw.state === 'DRAFT' ? 'Publish' : 'Unpublish'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {courseCoursework.length === 0 && <p className="text-center text-muted-foreground py-8">No assignments yet</p>}
        </div>
      </ScrollArea>
    </div>
  );
}
