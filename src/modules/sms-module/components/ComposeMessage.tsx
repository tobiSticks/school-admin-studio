import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Send, Users, GraduationCap, UserCheck, FileText, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { SMSRecipient, SMSTemplate } from '../types';

interface ComposeMessageProps {
  templates: SMSTemplate[];
  students: SMSRecipient[];
  parents: SMSRecipient[];
  staff: SMSRecipient[];
  onSend: (message: string, recipientType: string, recipients: SMSRecipient[]) => void;
}

export const ComposeMessage = ({ templates, students, parents, staff, onSend }: ComposeMessageProps) => {
  const [message, setMessage] = useState('');
  const [recipientType, setRecipientType] = useState<'all_students' | 'all_parents' | 'all_staff' | 'custom'>('all_parents');
  const [selectedRecipients, setSelectedRecipients] = useState<SMSRecipient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [showRecipientDialog, setShowRecipientDialog] = useState(false);

  const maxChars = 160;
  const charCount = message.length;
  const messagePages = Math.ceil(charCount / maxChars) || 1;

  const allRecipients = [...students, ...parents, ...staff];
  const filteredRecipients = allRecipients.filter(
    (r) => r.name.toLowerCase().includes(searchTerm.toLowerCase()) || r.phone.includes(searchTerm)
  );

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      setMessage(template.message);
    }
  };

  const toggleRecipient = (recipient: SMSRecipient) => {
    setSelectedRecipients((prev) => {
      const exists = prev.find((r) => r.id === recipient.id);
      if (exists) {
        return prev.filter((r) => r.id !== recipient.id);
      }
      return [...prev, recipient];
    });
  };

  const removeRecipient = (id: string) => {
    setSelectedRecipients((prev) => prev.filter((r) => r.id !== id));
  };

  const getRecipientCount = () => {
    switch (recipientType) {
      case 'all_students':
        return students.length;
      case 'all_parents':
        return parents.length;
      case 'all_staff':
        return staff.length;
      case 'custom':
        return selectedRecipients.length;
      default:
        return 0;
    }
  };

  const handleSend = () => {
    if (!message.trim()) {
      toast.error('Please enter a message');
      return;
    }

    if (recipientType === 'custom' && selectedRecipients.length === 0) {
      toast.error('Please select at least one recipient');
      return;
    }

    let recipients: SMSRecipient[] = [];
    switch (recipientType) {
      case 'all_students':
        recipients = students;
        break;
      case 'all_parents':
        recipients = parents;
        break;
      case 'all_staff':
        recipients = staff;
        break;
      case 'custom':
        recipients = selectedRecipients;
        break;
    }

    onSend(message, recipientType, recipients);
    setMessage('');
    setSelectedRecipients([]);
    setSelectedTemplate('');
  };

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Send className="h-5 w-5 text-primary" />
          Compose SMS
        </CardTitle>
        <CardDescription>Send SMS to students, parents, or staff members</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Template Selection */}
        <div className="space-y-2">
          <Label>Use Template (Optional)</Label>
          <Select value={selectedTemplate} onValueChange={handleTemplateSelect}>
            <SelectTrigger>
              <SelectValue placeholder="Select a template..." />
            </SelectTrigger>
            <SelectContent>
              {templates.map((template) => (
                <SelectItem key={template.id} value={template.id}>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    {template.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Recipient Type Selection */}
        <div className="space-y-3">
          <Label>Select Recipients</Label>
          <RadioGroup value={recipientType} onValueChange={(v) => setRecipientType(v as typeof recipientType)}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center space-x-2 p-3 rounded-lg border border-border hover:bg-accent/50 cursor-pointer">
                <RadioGroupItem value="all_parents" id="all_parents" />
                <Label htmlFor="all_parents" className="flex items-center gap-2 cursor-pointer">
                  <Users className="h-4 w-4 text-blue-500" />
                  All Parents ({parents.length})
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-lg border border-border hover:bg-accent/50 cursor-pointer">
                <RadioGroupItem value="all_students" id="all_students" />
                <Label htmlFor="all_students" className="flex items-center gap-2 cursor-pointer">
                  <GraduationCap className="h-4 w-4 text-emerald-500" />
                  All Students ({students.length})
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-lg border border-border hover:bg-accent/50 cursor-pointer">
                <RadioGroupItem value="all_staff" id="all_staff" />
                <Label htmlFor="all_staff" className="flex items-center gap-2 cursor-pointer">
                  <UserCheck className="h-4 w-4 text-purple-500" />
                  All Staff ({staff.length})
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-3 rounded-lg border border-border hover:bg-accent/50 cursor-pointer">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom" className="flex items-center gap-2 cursor-pointer">
                  <Users className="h-4 w-4 text-amber-500" />
                  Custom Selection
                </Label>
              </div>
            </div>
          </RadioGroup>
        </div>

        {/* Custom Recipient Selection */}
        {recipientType === 'custom' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Selected Recipients ({selectedRecipients.length})</Label>
              <Dialog open={showRecipientDialog} onOpenChange={setShowRecipientDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Users className="h-4 w-4 mr-2" />
                    Add Recipients
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Select Recipients</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by name or phone..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <ScrollArea className="h-[300px] border rounded-lg p-2">
                      <div className="space-y-2">
                        {filteredRecipients.map((recipient) => {
                          const isSelected = selectedRecipients.some((r) => r.id === recipient.id);
                          return (
                            <div
                              key={recipient.id}
                              className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                                isSelected ? 'bg-primary/10 border-primary' : 'hover:bg-accent/50'
                              }`}
                              onClick={() => toggleRecipient(recipient)}
                            >
                              <div className="flex items-center gap-3">
                                <Checkbox checked={isSelected} />
                                <div>
                                  <p className="font-medium">{recipient.name}</p>
                                  <p className="text-sm text-muted-foreground">{recipient.phone}</p>
                                </div>
                              </div>
                              <Badge variant="outline" className="capitalize">
                                {recipient.type}
                              </Badge>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                    <Button onClick={() => setShowRecipientDialog(false)} className="w-full">
                      Done ({selectedRecipients.length} selected)
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {selectedRecipients.length > 0 && (
              <div className="flex flex-wrap gap-2 p-3 bg-accent/30 rounded-lg">
                {selectedRecipients.map((recipient) => (
                  <Badge key={recipient.id} variant="secondary" className="flex items-center gap-1">
                    {recipient.name}
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-destructive"
                      onClick={() => removeRecipient(recipient.id)}
                    />
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Message Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Message</Label>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className={charCount > maxChars * 3 ? 'text-destructive' : ''}>
                {charCount} characters
              </span>
              <span>•</span>
              <span>{messagePages} page(s)</span>
            </div>
          </div>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your message here..."
            rows={5}
            className="resize-none"
          />
          <p className="text-xs text-muted-foreground">
            Note: SMS messages are charged per 160 characters. Use placeholders like {'{student_name}'}, {'{amount}'}, {'{date}'} for templates.
          </p>
        </div>

        {/* Send Button */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div className="text-sm text-muted-foreground">
            Recipients: <span className="font-semibold text-foreground">{getRecipientCount()}</span>
          </div>
          <Button onClick={handleSend} disabled={!message.trim() || getRecipientCount() === 0}>
            <Send className="h-4 w-4 mr-2" />
            Send SMS
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
