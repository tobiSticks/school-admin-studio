import React, { useState } from 'react';
import { Edit2, Trash2, History, Check, CheckCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useChat } from '@/contexts/ChatContext';
import { Message } from '@/types/chat';
import { EditHistoryViewer } from './EditHistoryViewer';
import { EditMessageDialog } from './EditMessageDialog';
import { format } from 'date-fns';

interface MessageItemProps {
  message: Message;
}

export const MessageItem: React.FC<MessageItemProps> = ({ message }) => {
  const { currentUser, getUserById, canDeleteMessage, deleteMessage } = useChat();
  const [showHistory, setShowHistory] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const sender = getUserById(message.senderId);
  const isOwnMessage = currentUser?.id === message.senderId;
  const isAdmin = currentUser?.role === 'admin';

  // Admin can see deleted messages, others cannot
  if (message.isDeleted && !isAdmin) {
    return null;
  }

  const handleDelete = () => {
    if (canDeleteMessage(message)) {
      deleteMessage(message.id);
    }
  };

  const makeLinksClickable = (text: string) => {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.split(urlRegex).map((part, i) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline"
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  return (
    <>
      <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
        <div className={`max-w-[85%] md:max-w-[70%] ${isOwnMessage ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
          {!isOwnMessage && (
            <span className="text-xs text-muted-foreground px-2">{sender?.name}</span>
          )}
          
          <div
            onClick={() => setShowActions(!showActions)}
            className={`rounded-lg px-4 py-2 cursor-pointer transition-all ${
              message.isDeleted
                ? 'bg-destructive/10 border border-destructive/20'
                : isOwnMessage
                ? 'bg-primary text-primary-foreground hover:opacity-90'
                : 'bg-muted hover:bg-muted/80'
            }`}
          >
            {message.isDeleted ? (
              <p className="text-sm italic text-destructive">Message deleted</p>
            ) : (
              <p className="text-sm whitespace-pre-wrap break-words">{makeLinksClickable(message.content)}</p>
            )}
            
            <div className="flex items-center gap-2 mt-1">
              <span className={`text-xs ${isOwnMessage && !message.isDeleted ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                {format(new Date(message.timestamp), 'HH:mm')}
              </span>
              {message.isEdited && !message.isDeleted && (
                <span className={`text-xs italic ${isOwnMessage ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                  edited
                </span>
              )}
              {isOwnMessage && !message.isDeleted && (
                <>
                  {message.readAt ? (
                    <CheckCheck className={`h-3 w-3 ${isOwnMessage ? 'text-primary-foreground/70' : 'text-muted-foreground'}`} />
                  ) : (
                    <Check className={`h-3 w-3 ${isOwnMessage ? 'text-primary-foreground/70' : 'text-muted-foreground'}`} />
                  )}
                </>
              )}
            </div>
          </div>

          {/* Actions */}
          {!message.isDeleted && showActions && (
            <div className="flex gap-1 px-2 animate-in fade-in duration-200">
              {message.isEdited && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowHistory(true)}
                  className="h-6 px-2 text-xs"
                >
                  <History className="h-3 w-3 mr-1" />
                  History
                </Button>
              )}
              
              {isOwnMessage && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowEditDialog(true)}
                    className="h-6 px-2 text-xs"
                  >
                    <Edit2 className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  
                  {canDeleteMessage(message) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleDelete}
                      className="h-6 px-2 text-xs text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <EditHistoryViewer
        message={message}
        open={showHistory}
        onClose={() => setShowHistory(false)}
      />

      <EditMessageDialog
        message={message}
        open={showEditDialog}
        onClose={() => setShowEditDialog(false)}
      />
    </>
  );
};
