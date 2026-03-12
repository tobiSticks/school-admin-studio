import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useGoogleClassroom } from '../contexts/GoogleClassroomContext';
import { UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Props { courseId: string; }

export function StudentInviteDialog({ courseId }: Props) {
  const { db } = useGoogleClassroom();
  const { addStudent, addStudentsBulk } = db;
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [singleName, setSingleName] = useState('');
  const [singleEmail, setSingleEmail] = useState('');
  const [bulkText, setBulkText] = useState('');

  const handleSingleAdd = async () => {
    if (!singleName.trim()) { toast({ title: 'Error', description: 'Student name is required', variant: 'destructive' }); return; }
    await addStudent({ course_id: courseId, student_name: singleName, student_email: singleEmail });
    setSingleName('');
    setSingleEmail('');
    setIsOpen(false);
  };

  const handleBulkAdd = async () => {
    const lines = bulkText.trim().split('\n').filter(Boolean);
    const studentsData = lines.map(line => {
      const parts = line.split(',').map(p => p.trim());
      return { name: parts[0] || '', email: parts[1] || '' };
    }).filter(s => s.name);

    if (studentsData.length === 0) { toast({ title: 'Error', description: 'No valid entries found', variant: 'destructive' }); return; }
    await addStudentsBulk(courseId, studentsData);
    setBulkText('');
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button size="sm"><UserPlus className="w-4 h-4 mr-2" />Add Students</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Students</DialogTitle>
          <DialogDescription>Add one or more students to this class</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="single">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="single">Single</TabsTrigger>
            <TabsTrigger value="bulk">Bulk Import</TabsTrigger>
          </TabsList>
          <TabsContent value="single" className="space-y-4 py-4">
            <div className="space-y-2"><Label>Name *</Label><Input value={singleName} onChange={(e) => setSingleName(e.target.value)} placeholder="Student name" /></div>
            <div className="space-y-2"><Label>Email</Label><Input value={singleEmail} onChange={(e) => setSingleEmail(e.target.value)} placeholder="student@email.com" /></div>
            <Button className="w-full" onClick={handleSingleAdd}>Add Student</Button>
          </TabsContent>
          <TabsContent value="bulk" className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Paste student list (one per line: Name, Email)</Label>
              <Textarea value={bulkText} onChange={(e) => setBulkText(e.target.value)} placeholder="John Doe, john@email.com&#10;Jane Smith, jane@email.com" rows={6} />
            </div>
            <Button className="w-full" onClick={handleBulkAdd}>Import Students</Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
