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
import { Plus, Calendar, MapPin, Users, Edit, Trash2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const EVENT_TYPES = [
  { value: 'reunion', label: 'Reunion / Homecoming' },
  { value: 'meeting', label: 'Annual General Meeting' },
  { value: 'fundraiser', label: 'Fundraising Dinner' },
  { value: 'mentorship', label: 'Career Mentorship Day' },
  { value: 'social', label: 'Social Gathering' },
];

const STATUS_COLORS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  upcoming: 'default',
  ongoing: 'secondary',
  completed: 'outline',
  cancelled: 'destructive',
};

export const EventsPage = () => {
  const { events, addEvent, updateEvent, deleteEvent, isLoading, schoolId } = useAlumni();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(undefined);
  const [formData, setFormData] = useState({
    title: '', description: '', event_type: 'reunion', date: '', end_date: '',
    location: '', organizer: '', budget: '', status: 'upcoming',
  });

  const resetForm = () => setFormData({ title: '', description: '', event_type: 'reunion', date: '', end_date: '', location: '', organizer: '', budget: '', status: 'upcoming' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      budget: formData.budget ? parseFloat(formData.budget) : 0,
      attendee_count: 0,
      school_id: schoolId!,
    };
    if (editing) {
      await updateEvent(editing.id, payload);
    } else {
      await addEvent(payload as any);
    }
    setIsDialogOpen(false);
    resetForm();
    setEditing(undefined);
  };

  const handleEdit = (event: any) => {
    setEditing(event);
    setFormData({
      title: event.title, description: event.description, event_type: event.event_type,
      date: event.date, end_date: event.end_date || '', location: event.location,
      organizer: event.organizer, budget: event.budget?.toString() || '', status: event.status,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this event?')) await deleteEvent(id);
  };

  if (isLoading) return <div className="space-y-6"><Skeleton className="h-10 w-64" /><div className="grid grid-cols-1 md:grid-cols-2 gap-6">{[1,2].map(i => <Skeleton key={i} className="h-48" />)}</div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Alumni Events</h1>
          <p className="text-muted-foreground mt-2">Manage reunions, AGMs, and social events</p>
        </div>
        <Button onClick={() => { setEditing(undefined); resetForm(); setIsDialogOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />Create Event
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {events.map(event => (
          <Card key={event.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{event.title}</span>
                <div className="flex gap-2">
                  <Badge variant="outline">{EVENT_TYPES.find(t => t.value === event.event_type)?.label || event.event_type}</Badge>
                  <Badge variant={STATUS_COLORS[event.status] || 'default'}>{event.status}</Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{event.description}</p>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />{new Date(event.date).toLocaleDateString()}</span>
                {event.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{event.location}</span>}
                <span className="flex items-center gap-1"><Users className="h-4 w-4" />{event.attendee_count} attendees</span>
              </div>
              {event.organizer && <p className="text-sm text-muted-foreground">Organizer: {event.organizer}</p>}
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(event)} className="flex-1"><Edit className="h-4 w-4 mr-2" />Edit</Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(event.id)} className="flex-1"><Trash2 className="h-4 w-4 mr-2" />Delete</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {events.length === 0 && <div className="text-center py-12"><p className="text-muted-foreground">No events created yet</p></div>}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? 'Edit' : 'Create'} Event</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Event Type *</Label>
                <Select value={formData.event_type} onValueChange={v => setFormData({ ...formData, event_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{EVENT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={v => setFormData({ ...formData, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Date *</Label><Input type="date" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required /></div>
              <div className="space-y-2"><Label>End Date</Label><Input type="date" value={formData.end_date} onChange={e => setFormData({ ...formData, end_date: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Location</Label><Input value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} /></div>
              <div className="space-y-2"><Label>Organizer</Label><Input value={formData.organizer} onChange={e => setFormData({ ...formData, organizer: e.target.value })} /></div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditing(undefined); }}>Cancel</Button>
              <Button type="submit">{editing ? 'Update' : 'Create'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
