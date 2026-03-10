import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, Send, MoreVertical, Smile } from 'lucide-react';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useChat } from '@/contexts/ChatContext';
import { MessageItem } from './MessageItem';
import { TypingIndicator } from './TypingIndicator';
import { User } from '@/types/chat';

interface ChatWindowProps {
  otherUser: User;
  onBack?: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ otherUser, onBack }) => {
  const { 
    currentUser, 
    getOrCreateConversation, 
    getConversationMessages, 
    sendMessage, 
    setActiveChat, 
    markMessagesAsRead,
    setTyping,
    getTypingUsersInConversation
  } = useChat();
  const [messageText, setMessageText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const conversation = currentUser ? getOrCreateConversation(currentUser.id, otherUser.id) : null;
  const messages = conversation ? getConversationMessages(conversation.id) : [];
  const typingUsers = conversation ? getTypingUsersInConversation(conversation.id).filter(u => u.id !== currentUser?.id) : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Cleanup typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      // Clear typing state when leaving chat
      if (currentUser && conversation) {
        setTyping(currentUser.id, conversation.id, false);
      }
    };
  }, [currentUser, conversation, setTyping]);

  // Track that this user is actively chatting and mark messages as read
  useEffect(() => {
    if (currentUser && conversation?.id) {
      setActiveChat(currentUser.id, conversation.id);
      markMessagesAsRead(conversation.id);
      return () => {
        setActiveChat(currentUser.id, null);
      };
    }
  }, [currentUser?.id, conversation?.id, setActiveChat, markMessagesAsRead]);

  const handleSend = () => {
    if (!messageText.trim()) return;
    sendMessage(otherUser.id, messageText);
    setMessageText('');
  };

  const handleTyping = useCallback(() => {
    if (!currentUser || !conversation) return;

    // Set typing state
    setTyping(currentUser.id, conversation.id, true);

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to clear typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      setTyping(currentUser.id, conversation.id, false);
    }, 2000);
  }, [currentUser, conversation, setTyping]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessageText(e.target.value);
    handleTyping();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setMessageText((prev) => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border bg-card">
        {onBack && (
          <Button variant="ghost" size="icon" onClick={onBack} className="lg:hidden">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        
        <div className="relative">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-sm font-medium text-primary">
              {otherUser.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
            </span>
          </div>
          {otherUser.isOnline && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground truncate">{otherUser.name}</h3>
          <p className="text-xs text-muted-foreground capitalize">{otherUser.role}</p>
        </div>

        <Button variant="ghost" size="icon">
          <MoreVertical className="h-5 w-5" />
        </Button>
      </div>

      {/* Admin Notice */}
      {currentUser?.role !== 'admin' && (
        <div className="bg-yellow-500/10 border-b border-yellow-500/20 px-4 py-2 text-xs text-yellow-700 dark:text-yellow-300">
          Note: School administrators can view all messages for monitoring purposes.
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageItem key={message.id} message={message} />
            ))}
            <TypingIndicator users={typingUsers} />
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border bg-card">
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <Textarea
              placeholder="Type your message..."
              value={messageText}
              onChange={handleTextChange}
              onKeyDown={handleKeyDown}
              className="min-h-[60px] max-h-[120px] resize-none pr-12"
              rows={2}
            />
            <Popover open={showEmojiPicker} onOpenChange={setShowEmojiPicker}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 bottom-2 h-8 w-8"
                  type="button"
                >
                  <Smile className="h-5 w-5 text-muted-foreground" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0 border-0" align="end" side="top">
                <EmojiPicker onEmojiClick={handleEmojiClick} />
              </PopoverContent>
            </Popover>
          </div>
          <Button onClick={handleSend} size="icon" className="flex-shrink-0 h-[60px]">
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};
