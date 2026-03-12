import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { Plus, FileText, Link, Video, Trash2, ExternalLink } from 'lucide-react';

interface Props { courseId: string; }

export function MaterialsManager({ courseId }: Props) {
  const { db } = useGoogleClassroom();
  const { materials, createMaterial, deleteMaterial } = db;
  const [isOpen, setIsOpen] = useState(false);
  const [newMat, setNewMat] = useState({ title: '', description: '', material_url: '', material_type: 'link' });

  const courseMaterials = materials.filter(m => m.course_id === courseId && m.state !== 'deleted');

  const handleCreate = async () => {
    if (!newMat.title.trim()) return;
    await createMaterial({ course_id: courseId, title: newMat.title, description: newMat.description, material_url: newMat.material_url, material_type: newMat.material_type });
    setNewMat({ title: '', description: '', material_url: '', material_type: 'link' });
    setIsOpen(false);
  };

  const getIcon = (type: string) => {
    if (type === 'video') return <Video className="w-4 h-4 text-destructive" />;
    if (type === 'link') return <Link className="w-4 h-4 text-primary" />;
    return <FileText className="w-4 h-4 text-muted-foreground" />;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Class Materials</h3>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild><Button size="sm"><Plus className="w-4 h-4 mr-2" />Add Material</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Material</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2"><Label>Title *</Label><Input value={newMat.title} onChange={(e) => setNewMat({...newMat, title: e.target.value})} /></div>
              <div className="space-y-2"><Label>Description</Label><Textarea value={newMat.description} onChange={(e) => setNewMat({...newMat, description: e.target.value})} /></div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={newMat.material_type} onValueChange={(v) => setNewMat({...newMat, material_type: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="link">Link</SelectItem>
                    <SelectItem value="file">File</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>URL</Label><Input value={newMat.material_url} onChange={(e) => setNewMat({...newMat, material_url: e.target.value})} placeholder="https://" /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate}>Add</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      <ScrollArea className="h-[400px]">
        <div className="space-y-3">
          {courseMaterials.map((mat) => (
            <Card key={mat.id}>
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {getIcon(mat.material_type)}
                  <div className="min-w-0">
                    <p className="font-medium truncate">{mat.title}</p>
                    {mat.description && <p className="text-sm text-muted-foreground truncate">{mat.description}</p>}
                  </div>
                </div>
                <div className="flex gap-1">
                  {mat.material_url && (
                    <Button variant="ghost" size="icon" onClick={() => window.open(mat.material_url, '_blank')}><ExternalLink className="w-4 h-4" /></Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => deleteMaterial(mat.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {courseMaterials.length === 0 && <p className="text-center text-muted-foreground py-8">No materials yet</p>}
        </div>
      </ScrollArea>
    </div>
  );
}
