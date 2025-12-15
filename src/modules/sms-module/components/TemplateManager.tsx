import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FileText, Plus, Edit2, Trash2, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { SMSTemplate } from '../types';

interface TemplateManagerProps {
  templates: SMSTemplate[];
  onAdd: (template: Omit<SMSTemplate, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onEdit: (template: SMSTemplate) => void;
  onDelete: (id: string) => void;
  onUseTemplate: (template: SMSTemplate) => void;
}

export const TemplateManager = ({ templates, onAdd, onEdit, onDelete, onUseTemplate }: TemplateManagerProps) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<SMSTemplate | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    message: '',
    category: 'general' as SMSTemplate['category'],
  });

  const categoryColors: Record<SMSTemplate['category'], string> = {
    general: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
    attendance: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
    fees: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    events: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    emergency: 'bg-destructive/10 text-destructive border-destructive/20',
    academic: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.message.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    if (editingTemplate) {
      onEdit({
        ...editingTemplate,
        ...formData,
        updatedAt: new Date().toISOString(),
      });
      toast.success('Template updated successfully');
    } else {
      onAdd(formData);
      toast.success('Template created successfully');
    }

    setFormData({ name: '', message: '', category: 'general' });
    setEditingTemplate(null);
    setShowAddDialog(false);
  };

  const openEditDialog = (template: SMSTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      message: template.message,
      category: template.category,
    });
    setShowAddDialog(true);
  };

  const handleCopy = (message: string) => {
    navigator.clipboard.writeText(message);
    toast.success('Template copied to clipboard');
  };

  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Message Templates
          </CardTitle>
          <CardDescription>Create and manage reusable SMS templates</CardDescription>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button onClick={() => {
              setEditingTemplate(null);
              setFormData({ name: '', message: '', category: 'general' });
            }}>
              <Plus className="h-4 w-4 mr-2" />
              New Template
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTemplate ? 'Edit Template' : 'Create New Template'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Template Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Fee Reminder"
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(v) => setFormData({ ...formData, category: v as SMSTemplate['category'] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="attendance">Attendance</SelectItem>
                    <SelectItem value="fees">Fees</SelectItem>
                    <SelectItem value="events">Events</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                    <SelectItem value="academic">Academic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Message Content</Label>
                <Textarea
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Enter your template message. Use {placeholders} for dynamic content."
                  rows={5}
                />
                <p className="text-xs text-muted-foreground">
                  Available placeholders: {'{student_name}'}, {'{parent_name}'}, {'{amount}'}, {'{date}'}, {'{time}'}, {'{event_name}'}, {'{venue}'}
                </p>
              </div>
              <Button onClick={handleSubmit} className="w-full">
                {editingTemplate ? 'Update Template' : 'Create Template'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <div className="space-y-3">
            {templates.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No templates created yet
              </div>
            ) : (
              templates.map((template) => (
                <div
                  key={template.id}
                  className="p-4 rounded-lg border border-border hover:bg-accent/30 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{template.name}</h4>
                        <Badge className={categoryColors[template.category]}>
                          {template.category}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{template.message}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" onClick={() => onUseTemplate(template)}>
                        <FileText className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleCopy(template.message)}>
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(template)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onDelete(template.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
