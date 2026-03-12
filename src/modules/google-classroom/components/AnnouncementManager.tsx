import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { Plus, Megaphone, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface Props { courseId?: string; }

export function AnnouncementManager({ courseId }: Props) {
  const { db } = useGoogleClassroom();
  const { announcements, courses, createAnnouncement, deleteAnnouncement } = db;
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState(courseId || '');

  const filtered = announcements.filter(a => {
    if (a.state === 'deleted') return false;
    if (courseId) return a.course_id === courseId;
    return true;
  });

  const getCourseName = (id: string) => courses.find(c => c.id === id)?.name || '';

  const handleCreate = async () => {
    const targetCourseId = courseId || selectedCourseId;
    if (!targetCourseId || !text.trim()) return;
    await createAnnouncement({ course_id: targetCourseId, text });
    setText('');
    setIsOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Announcements</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" />Post</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Post Announcement</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              {!courseId && (
                <div className="space-y-2">
                  <Label>Class *</Label>
                  <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
                    <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                    <SelectContent>
                      {courses.filter(c => c.course_state === 'active').map(c => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-2">
                <Label>Message *</Label>
                <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Share with your class..." rows={4} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate}>Post</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <ScrollArea className="h-[400px]">
        <div className="space-y-3">
          {filtered.map((ann) => (
            <Card key={ann.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex gap-3 flex-1">
                    <Megaphone className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      {!courseId && <Badge variant="outline" className="mb-1">{getCourseName(ann.course_id)}</Badge>}
                      <p className="whitespace-pre-wrap">{ann.text}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {ann.creator_name} · {format(new Date(ann.created_at), 'MMM d, yyyy h:mm a')}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteAnnouncement(ann.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {filtered.length === 0 && <p className="text-center text-muted-foreground py-8">No announcements yet</p>}
        </div>
      </ScrollArea>
    </div>
  );
}
