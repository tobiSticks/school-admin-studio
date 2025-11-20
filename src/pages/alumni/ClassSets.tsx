import { useState } from 'react';
import { useAlumni } from '@/contexts/AlumniContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Users, Edit, Trash2 } from 'lucide-react';
import { ClassSet } from '@/types/alumni';
import { toast } from 'sonner';

export const ClassSetsPage = () => {
  const { classSets, addClassSet, updateClassSet, deleteClassSet, alumni, hasPermission } =
    useAlumni();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSet, setEditingSet] = useState<ClassSet | undefined>();
  const [formData, setFormData] = useState({ name: '', year: '' });

  const canManage = hasPermission('class_sets');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSet) {
      updateClassSet(editingSet.id, formData);
      toast.success('Class set updated successfully');
    } else {
      const newSet: ClassSet = {
        id: `cs${Date.now()}`,
        name: formData.name,
        year: formData.year,
        members: [],
        createdAt: new Date().toISOString(),
      };
      addClassSet(newSet);
      toast.success('Class set created successfully');
    }
    setIsDialogOpen(false);
    setFormData({ name: '', year: '' });
    setEditingSet(undefined);
  };

  const handleEdit = (set: ClassSet) => {
    setEditingSet(set);
    setFormData({ name: set.name, year: set.year });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this class set?')) {
      deleteClassSet(id);
      toast.success('Class set deleted successfully');
    }
  };

  const getMemberCount = (memberIds: string[]) => {
    return memberIds.filter((id) => alumni.find((a) => a.id === id)).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Class Sets</h1>
          <p className="text-muted-foreground mt-2">Manage graduating classes and their members</p>
        </div>
        {canManage && (
          <Button
            onClick={() => {
              setEditingSet(undefined);
              setFormData({ name: '', year: '' });
              setIsDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Class Set
          </Button>
        )}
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
            <CardContent>
              <div className="flex items-center gap-2 text-muted-foreground mb-4">
                <Users className="h-5 w-5" />
                <span>{getMemberCount(set.members)} members</span>
              </div>
              {canManage && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(set)}
                    className="flex-1"
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(set.id)}
                    className="flex-1"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {classSets.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No class sets created yet</p>
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSet ? 'Edit' : 'Create'} Class Set</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Class Set Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Class of 2024"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year *</Label>
              <Input
                id="year"
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                placeholder="e.g., 2024"
                required
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  setFormData({ name: '', year: '' });
                  setEditingSet(undefined);
                }}
              >
                Cancel
              </Button>
              <Button type="submit">{editingSet ? 'Update' : 'Create'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
