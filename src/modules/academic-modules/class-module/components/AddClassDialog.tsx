import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Class, ClassLevel, ClassArm, ClassStream } from '../types';

interface AddClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (classData: Class) => void;
}

export const AddClassDialog: React.FC<AddClassDialogProps> = ({ open, onOpenChange, onAdd }) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    level: '' as ClassLevel,
    arm: '' as ClassArm,
    stream: '' as ClassStream | undefined,
    capacity: '40',
    classTeacherName: '',
    classroom: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.level || !formData.arm || !formData.classTeacherName || !formData.classroom) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    const newClass: Class = {
      id: `class_${Date.now()}`,
      name: `${formData.level}${formData.arm}`,
      level: formData.level,
      arm: formData.arm,
      stream: formData.stream,
      capacity: parseInt(formData.capacity),
      currentEnrollment: 0,
      classTeacherId: `T${Date.now()}`,
      classTeacherName: formData.classTeacherName,
      academicYear: '2024/2025',
      term: 'First Term',
      classroom: formData.classroom,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onAdd(newClass);
    toast({
      title: 'Success',
      description: `Class ${newClass.name} has been created successfully`,
    });
    onOpenChange(false);
    
    // Reset form
    setFormData({
      level: '' as ClassLevel,
      arm: '' as ClassArm,
      stream: undefined,
      capacity: '40',
      classTeacherName: '',
      classroom: '',
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Class</DialogTitle>
          <DialogDescription>Create a new class for the academic year</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="level">Class Level *</Label>
              <Select value={formData.level} onValueChange={(value) => setFormData({ ...formData, level: value as ClassLevel })}>
                <SelectTrigger id="level">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Primary1">Primary 1</SelectItem>
                  <SelectItem value="Primary2">Primary 2</SelectItem>
                  <SelectItem value="Primary3">Primary 3</SelectItem>
                  <SelectItem value="Primary4">Primary 4</SelectItem>
                  <SelectItem value="Primary5">Primary 5</SelectItem>
                  <SelectItem value="Primary6">Primary 6</SelectItem>
                  <SelectItem value="JSS1">JSS 1</SelectItem>
                  <SelectItem value="JSS2">JSS 2</SelectItem>
                  <SelectItem value="JSS3">JSS 3</SelectItem>
                  <SelectItem value="SS1">SS 1</SelectItem>
                  <SelectItem value="SS2">SS 2</SelectItem>
                  <SelectItem value="SS3">SS 3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="arm">Class Arm *</Label>
              <Select value={formData.arm} onValueChange={(value) => setFormData({ ...formData, arm: value as ClassArm })}>
                <SelectTrigger id="arm">
                  <SelectValue placeholder="Select arm" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A">A</SelectItem>
                  <SelectItem value="B">B</SelectItem>
                  <SelectItem value="C">C</SelectItem>
                  <SelectItem value="D">D</SelectItem>
                  <SelectItem value="E">E</SelectItem>
                  <SelectItem value="F">F</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {(formData.level === 'SS1' || formData.level === 'SS2' || formData.level === 'SS3') && (
            <div className="space-y-2">
              <Label htmlFor="stream">Stream (Optional for Senior Secondary)</Label>
              <Select value={formData.stream} onValueChange={(value) => setFormData({ ...formData, stream: value as ClassStream })}>
                <SelectTrigger id="stream">
                  <SelectValue placeholder="Select stream" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Science">Science</SelectItem>
                  <SelectItem value="Art">Art</SelectItem>
                  <SelectItem value="Commercial">Commercial</SelectItem>
                  <SelectItem value="General">General</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="capacity">Class Capacity *</Label>
            <Input
              id="capacity"
              type="number"
              placeholder="40"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              min="1"
              max="100"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="teacher">Class Teacher *</Label>
            <Input
              id="teacher"
              placeholder="Enter teacher name"
              value={formData.classTeacherName}
              onChange={(e) => setFormData({ ...formData, classTeacherName: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="classroom">Classroom *</Label>
            <Input
              id="classroom"
              placeholder="e.g., Block A - Room 101"
              value={formData.classroom}
              onChange={(e) => setFormData({ ...formData, classroom: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Class</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
