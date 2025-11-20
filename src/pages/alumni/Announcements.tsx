import { useState } from 'react';
import { useAlumni } from '@/contexts/AlumniContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Megaphone, Trash2 } from 'lucide-react';
import { Announcement } from '@/types/alumni';
import { toast } from 'sonner';

export const AnnouncementsPage = () => {
  const { announcements, addAnnouncement, deleteAnnouncement, currentUser, hasPermission } =
    useAlumni();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    recipients: 'all' as 'all' | 'alumni' | 'staff',
  });

  const canManage = hasPermission('announcements');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newAnnouncement: Announcement = {
      id: `an${Date.now()}`,
      title: formData.title,
      content: formData.content,
      author: currentUser.name,
      date: new Date().toISOString().split('T')[0],
      recipients: formData.recipients,
    };
    addAnnouncement(newAnnouncement);
    toast.success('Announcement published successfully');
    setIsDialogOpen(false);
    setFormData({ title: '', content: '', recipients: 'all' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this announcement?')) {
      deleteAnnouncement(id);
      toast.success('Announcement deleted successfully');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Announcements</h1>
          <p className="text-muted-foreground mt-2">Broadcast messages to alumni and staff</p>
        </div>
        {canManage && (
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Announcement
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {announcements.map((announcement) => (
          <Card key={announcement.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Megaphone className="h-5 w-5" />
                  <span>{announcement.title}</span>
                </div>
                <Badge variant="outline">
                  {announcement.recipients === 'all'
                    ? 'Everyone'
                    : announcement.recipients === 'alumni'
                    ? 'Alumni'
                    : 'Staff'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">
                {announcement.content}
              </p>
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <div className="text-sm text-muted-foreground">
                  <span>By {announcement.author}</span>
                  <span className="mx-2">•</span>
                  <span>{new Date(announcement.date).toLocaleDateString()}</span>
                </div>
                {canManage && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(announcement.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {announcements.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No announcements yet</p>
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Announcement</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Content *</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={5}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="recipients">Recipients *</Label>
              <Select
                value={formData.recipients}
                onValueChange={(value: 'all' | 'alumni' | 'staff') =>
                  setFormData({ ...formData, recipients: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Everyone</SelectItem>
                  <SelectItem value="alumni">Alumni Only</SelectItem>
                  <SelectItem value="staff">Staff Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setFormData({ title: '', content: '', recipients: 'all' });
                }}
              >
                Cancel
              </Button>
              <Button type="submit">Publish</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
