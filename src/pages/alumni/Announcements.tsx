import { useState } from 'react';
import { useAlumni } from '@/contexts/AlumniContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Megaphone, Trash2, AlertTriangle, AlertCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const PRIORITY_CONFIG: Record<string, { variant: 'default' | 'destructive' | 'secondary' | 'outline'; icon?: any }> = {
  normal: { variant: 'outline' },
  important: { variant: 'default', icon: AlertCircle },
  urgent: { variant: 'destructive', icon: AlertTriangle },
};

export const AnnouncementsPage = () => {
  const { announcements, addAnnouncement, deleteAnnouncement, classSets, isLoading, schoolId } = useAlumni();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '', content: '', recipients: 'all', target_class_set: '', priority: 'normal',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addAnnouncement({
      ...formData,
      author: 'Admin',
      date: new Date().toISOString().split('T')[0],
      school_id: schoolId!,
    } as any);
    setIsDialogOpen(false);
    setFormData({ title: '', content: '', recipients: 'all', target_class_set: '', priority: 'normal' });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this announcement?')) await deleteAnnouncement(id);
  };

  if (isLoading) return <div className="space-y-6"><Skeleton className="h-10 w-64" />{[1,2].map(i => <Skeleton key={i} className="h-32" />)}</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Announcements</h1>
          <p className="text-muted-foreground mt-2">Broadcast messages to alumni and staff</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />New Announcement
        </Button>
      </div>

      <div className="space-y-4">
        {announcements.map(announcement => {
          const priorityCfg = PRIORITY_CONFIG[announcement.priority] || PRIORITY_CONFIG.normal;
          const PriorityIcon = priorityCfg.icon;
          return (
            <Card key={announcement.id} className={announcement.priority === 'urgent' ? 'border-destructive' : announcement.priority === 'important' ? 'border-primary' : ''}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {PriorityIcon && <PriorityIcon className="h-5 w-5" />}
                    <Megaphone className="h-5 w-5" />
                    <span>{announcement.title}</span>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={priorityCfg.variant}>{announcement.priority}</Badge>
                    <Badge variant="outline">
                      {announcement.recipients === 'all' ? 'Everyone' : announcement.recipients === 'alumni' ? 'Alumni' : announcement.recipients === 'class_set' ? announcement.target_class_set : 'Staff'}
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{announcement.content}</p>
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    <span>By {announcement.author}</span>
                    <span className="mx-2">•</span>
                    <span>{new Date(announcement.date).toLocaleDateString()}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(announcement.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {announcements.length === 0 && <div className="text-center py-12"><p className="text-muted-foreground">No announcements yet</p></div>}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create Announcement</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Content *</Label>
              <Textarea value={formData.content} onChange={e => setFormData({ ...formData, content: e.target.value })} rows={5} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Recipients *</Label>
                <Select value={formData.recipients} onValueChange={v => setFormData({ ...formData, recipients: v, target_class_set: '' })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Everyone</SelectItem>
                    <SelectItem value="alumni">Alumni Only</SelectItem>
                    <SelectItem value="staff">Staff Only</SelectItem>
                    <SelectItem value="class_set">Specific Class Set</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={formData.priority} onValueChange={v => setFormData({ ...formData, priority: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="important">Important</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {formData.recipients === 'class_set' && (
              <div className="space-y-2">
                <Label>Target Class Set</Label>
                <Select value={formData.target_class_set} onValueChange={v => setFormData({ ...formData, target_class_set: v })}>
                  <SelectTrigger><SelectValue placeholder="Select class set" /></SelectTrigger>
                  <SelectContent>
                    {classSets.map(cs => <SelectItem key={cs.id} value={cs.name}>{cs.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button type="submit">Publish</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
