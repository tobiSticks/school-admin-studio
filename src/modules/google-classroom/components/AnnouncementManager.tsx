import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { Plus, Megaphone, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface Props { courseId: string; }

export function AnnouncementManager({ courseId }: Props) {
  const { announcements, createAnnouncement, deleteAnnouncement } = useGoogleClassroom();
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');

  const courseAnnouncements = announcements.filter(a => a.courseId === courseId && a.state !== 'DELETED');

  const handleCreate = async () => {
    await createAnnouncement({ courseId, text });
    setText('');
    setIsOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Announcements</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" />Post Announcement</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Post Announcement</DialogTitle></DialogHeader>
            <div className="py-4">
              <Label>Message</Label>
              <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Share with your class..." rows={4} />
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button><Button onClick={handleCreate}>Post</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <ScrollArea className="h-[400px]">
        <div className="space-y-3">
          {courseAnnouncements.map((ann) => (
            <Card key={ann.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                    <Megaphone className="w-5 h-5 text-orange-500 mt-0.5" />
                    <div>
                      <p className="whitespace-pre-wrap">{ann.text}</p>
                      <p className="text-xs text-muted-foreground mt-2">{format(new Date(ann.creationTime), 'MMM d, yyyy h:mm a')}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteAnnouncement(ann.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {courseAnnouncements.length === 0 && <p className="text-center text-muted-foreground py-8">No announcements yet</p>}
        </div>
      </ScrollArea>
    </div>
  );
}
