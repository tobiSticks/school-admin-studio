import { useState } from 'react';
import { useAlumni } from '@/contexts/AlumniContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Users, Edit, Trash2, Quote, Phone } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export const ClassSetsPage = () => {
  const { classSets, addClassSet, updateClassSet, deleteClassSet, alumni, isLoading, schoolId } = useAlumni();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSet, setEditingSet] = useState<any>(undefined);
  const [formData, setFormData] = useState({ name: '', year: '', motto: '', class_rep_name: '', class_rep_phone: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const memberCount = alumni.filter(a => a.class_set === formData.name).length;
    if (editingSet) {
      await updateClassSet(editingSet.id, { ...formData, member_count: memberCount });
    } else {
      await addClassSet({ ...formData, member_count: memberCount, school_id: schoolId! } as any);
    }
    setIsDialogOpen(false);
    setFormData({ name: '', year: '', motto: '', class_rep_name: '', class_rep_phone: '' });
    setEditingSet(undefined);
  };

  const handleEdit = (set: any) => {
    setEditingSet(set);
    setFormData({ name: set.name, year: set.year, motto: set.motto || '', class_rep_name: set.class_rep_name || '', class_rep_phone: set.class_rep_phone || '' });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this class set?')) {
      await deleteClassSet(id);
    }
  };

  const getMemberCount = (name: string) => alumni.filter(a => a.class_set === name).length;

  if (isLoading) return <div className="space-y-6"><Skeleton className="h-10 w-64" /><div className="grid grid-cols-1 md:grid-cols-3 gap-6">{[1,2,3].map(i => <Skeleton key={i} className="h-48" />)}</div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Class Sets</h1>
          <p className="text-muted-foreground mt-2">Manage graduating classes (Old Students Association sets)</p>
        </div>
        <Button onClick={() => { setEditingSet(undefined); setFormData({ name: '', year: '', motto: '', class_rep_name: '', class_rep_phone: '' }); setIsDialogOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />Create Class Set
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {classSets.map((set) => (
          <Card key={set.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{set.name}</span>
                <Badge>{set.year}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="h-5 w-5" />
                <span>{getMemberCount(set.name)} members</span>
              </div>
              {set.motto && (
                <div className="flex items-start gap-2 text-muted-foreground text-sm">
                  <Quote className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span className="italic">"{set.motto}"</span>
                </div>
              )}
              {set.class_rep_name && (
                <div className="text-sm text-muted-foreground">
                  <span className="font-medium">Class Rep:</span> {set.class_rep_name}
                  {set.class_rep_phone && (
                    <span className="flex items-center gap-1 mt-1"><Phone className="h-3 w-3" />{set.class_rep_phone}</span>
                  )}
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => handleEdit(set)} className="flex-1">
                  <Edit className="h-4 w-4 mr-2" />Edit
                </Button>
                <Button variant="destructive" size="sm" onClick={() => handleDelete(set.id)} className="flex-1">
                  <Trash2 className="h-4 w-4 mr-2" />Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {classSets.length === 0 && <div className="text-center py-12"><p className="text-muted-foreground">No class sets created yet</p></div>}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editingSet ? 'Edit' : 'Create'} Class Set</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Class Set Name *</Label>
              <Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g., Class of 2024" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year *</Label>
              <Input id="year" value={formData.year} onChange={(e) => setFormData({ ...formData, year: e.target.value })} placeholder="e.g., 2024" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="motto">Set Motto</Label>
              <Input id="motto" value={formData.motto} onChange={(e) => setFormData({ ...formData, motto: e.target.value })} placeholder="e.g., Knowledge is Power" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rep_name">Class Rep Name</Label>
                <Input id="rep_name" value={formData.class_rep_name} onChange={(e) => setFormData({ ...formData, class_rep_name: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rep_phone">Class Rep Phone</Label>
                <Input id="rep_phone" value={formData.class_rep_phone} onChange={(e) => setFormData({ ...formData, class_rep_phone: e.target.value })} />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); setEditingSet(undefined); }}>Cancel</Button>
              <Button type="submit">{editingSet ? 'Update' : 'Create'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
