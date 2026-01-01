import React from 'react';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Message } from '@/types/chat';

interface EditHistoryViewerProps {
  message: Message;
  open: boolean;
  onClose: () => void;
}

export const EditHistoryViewer: React.FC<EditHistoryViewerProps> = ({ message, open, onClose }) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Message Edit History</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Current Version */}
          <div className="border-l-4 border-primary pl-4 py-2">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-semibold text-primary">Current Version</span>
              <span className="text-xs text-muted-foreground">
                {format(new Date(message.timestamp), 'PPp')}
              </span>
            </div>
            <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
          </div>

          {/* Previous Versions */}
          {message.editHistory.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-muted-foreground">Previous Versions</h4>
              {message.editHistory.map((version, index) => (
                <div key={index} className="border-l-4 border-muted pl-4 py-2 bg-muted/20">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium">Version {message.editHistory.length - index}</span>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(version.editedAt), 'PPp')}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap break-words text-muted-foreground">
                    {version.content}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Original Message */}
          {message.editHistory.length > 0 && (
            <div className="border-l-4 border-muted-foreground/30 pl-4 py-2 bg-muted/10">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium">Original Message</span>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(message.timestamp), 'PPp')}
                </span>
              </div>
              <p className="text-sm whitespace-pre-wrap break-words text-muted-foreground">
                {message.editHistory[message.editHistory.length - 1]?.content || message.content}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
