import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useChat } from '@/contexts/ChatContext';
import { Message } from '@/types/chat';

interface EditMessageDialogProps {
  message: Message;
  open: boolean;
  onClose: () => void;
}

export const EditMessageDialog: React.FC<EditMessageDialogProps> = ({ message, open, onClose }) => {
  const { editMessage } = useChat();
  const [editedContent, setEditedContent] = useState(message.content);

  useEffect(() => {
    setEditedContent(message.content);
  }, [message.content, open]);

  const handleSave = () => {
    if (editedContent.trim() && editedContent !== message.content) {
      editMessage(message.id, editedContent);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Message</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            className="min-h-[120px]"
            placeholder="Edit your message..."
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!editedContent.trim() || editedContent === message.content}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
