import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, Send, ArrowLeft, Smile, Edit2, Trash2, Check, X, MessageSquare, Users } from 'lucide-react';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useChatDB, ChatConversation, ChatMessage, SchoolUser } from '@/hooks/useChatDB';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export function PortalChatTab() {
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    messages,
    schoolUsers,
    loading,
    messagesLoading,
    currentUserId,
    typingUsers,
    onlineUsers,
    sendTypingIndicator,
    startConversation,
    sendMessage,
    editMessage,
    deleteMessage,
    getOtherParticipant,
  } = useChatDB();

  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMobileChat, setShowMobileChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!messageText.trim()) return;
    await sendMessage(messageText);
    setMessageText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleTyping = useCallback(() => {
    sendTypingIndicator();
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {}, 2000);
  }, [sendTypingIndicator]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessageText(e.target.value);
    handleTyping();
  };

  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setMessageText(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  const handleStartChat = async (user: SchoolUser) => {
    await startConversation(user.user_id);
    setShowNewChat(false);
    setShowMobileChat(true);
  };

  const handleSelectConversation = (conv: ChatConversation) => {
    setActiveConversationId(conv.id);
    setShowMobileChat(true);
  };

  const handleBack = () => {
    setShowMobileChat(false);
    setActiveConversationId(null);
  };

  const handleEditStart = (msg: ChatMessage) => {
    setEditingMessageId(msg.id);
    setEditText(msg.content);
  };

  const handleEditSave = async () => {
    if (editingMessageId && editText.trim()) {
      await editMessage(editingMessageId, editText.trim());
      setEditingMessageId(null);
      setEditText('');
    }
  };

  const handleEditCancel = () => {
    setEditingMessageId(null);
    setEditText('');
  };

  const filteredConversations = conversations.filter(conv => {
    if (!searchQuery) return true;
    const other = getOtherParticipant(conv);
    return other?.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           other?.email.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const filteredUsers = schoolUsers.filter(u =>
    u.full_name.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearchQuery.toLowerCase())
  );

  const activeConversation = conversations.find(c => c.id === activeConversationId);
  const activeOtherUser = activeConversation ? getOtherParticipant(activeConversation) : undefined;

  const getInitials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const isOnline = (userId: string) => onlineUsers.has(userId);

  // Conversation List Panel
  const renderConversationList = () => (
    <div className="flex flex-col h-full bg-background border-r border-border">
      <div className="p-4 border-b border-border space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Messages</h2>
          <Button size="sm" onClick={() => setShowNewChat(!showNewChat)} variant={showNewChat ? "secondary" : "default"}>
            {showNewChat ? <X className="h-4 w-4" /> : <Edit2 className="h-4 w-4" />}
          </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder={showNewChat ? "Search users..." : "Search conversations..."}
            value={showNewChat ? userSearchQuery : searchQuery}
            onChange={(e) => showNewChat ? setUserSearchQuery(e.target.value) : setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        {showNewChat ? (
          <div className="divide-y divide-border">
            {filteredUsers.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Users className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No users found</p>
              </div>
            ) : (
              filteredUsers.map(user => (
                <button
                  key={user.user_id}
                  onClick={() => handleStartChat(user)}
                  className="w-full p-3 hover:bg-accent/50 transition-colors text-left flex items-center gap-3"
                >
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-xs font-medium text-primary">{getInitials(user.full_name)}</span>
                    </div>
                    {isOnline(user.user_id) && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{user.full_name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  {user.role && <Badge variant="outline" className="text-[10px] shrink-0">{user.role}</Badge>}
                </button>
              ))
            )}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {loading ? (
              <div className="p-8 text-center text-muted-foreground">
                <p className="text-sm">Loading conversations...</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <MessageSquare className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No conversations yet</p>
                <Button size="sm" variant="outline" className="mt-3" onClick={() => setShowNewChat(true)}>
                  Start a conversation
                </Button>
              </div>
            ) : (
              filteredConversations.map(conv => {
                const other = getOtherParticipant(conv);
                if (!other) return null;
                return (
                  <button
                    key={conv.id}
                    onClick={() => handleSelectConversation(conv)}
                    className={cn(
                      "w-full p-3 hover:bg-accent/50 transition-colors text-left flex items-start gap-3",
                      activeConversationId === conv.id && "bg-accent/30"
                    )}
                  >
                    <div className="relative shrink-0">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xs font-medium text-primary">{getInitials(other.full_name)}</span>
                      </div>
                      {isOnline(other.user_id) && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-sm truncate">{other.full_name}</p>
                        {conv.last_message && (
                          <span className="text-[10px] text-muted-foreground shrink-0">
                            {formatDistanceToNow(new Date(conv.last_message.created_at), { addSuffix: false })}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-muted-foreground truncate">
                          {conv.last_message?.is_deleted
                            ? 'Message deleted'
                            : conv.last_message?.content || 'No messages yet'}
                        </p>
                        {conv.unread_count > 0 && (
                          <Badge className="h-5 min-w-5 flex items-center justify-center rounded-full text-[10px] shrink-0">
                            {conv.unread_count}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}
      </ScrollArea>
    </div>
  );

  // Chat Window
  const renderChatWindow = () => {
    if (!activeConversationId || !activeOtherUser) {
      return (
        <div className="hidden lg:flex h-full items-center justify-center text-muted-foreground bg-muted/20">
          <div className="text-center space-y-2">
            <MessageSquare className="h-12 w-12 mx-auto opacity-30" />
            <p>Select a conversation or start a new chat</p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col h-full bg-background">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-border bg-card">
          <Button variant="ghost" size="icon" onClick={handleBack} className="lg:hidden shrink-0">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-sm font-medium text-primary">{getInitials(activeOtherUser.full_name)}</span>
            </div>
            {isOnline(activeOtherUser.user_id) && (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-foreground truncate">{activeOtherUser.full_name}</h3>
            <p className="text-xs text-muted-foreground">
              {isOnline(activeOtherUser.user_id) ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messagesLoading ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>No messages yet. Say hello!</p>
            </div>
          ) : (
            <>
              {messages.map(msg => {
                const isOwn = msg.sender_id === currentUserId;
                const isEditing = editingMessageId === msg.id;

                if (msg.is_deleted) {
                  return (
                    <div key={msg.id} className={cn("flex", isOwn ? "justify-end" : "justify-start")}>
                      <div className="px-4 py-2 rounded-2xl bg-muted/50 italic text-muted-foreground text-sm">
                        Message deleted
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className={cn("flex group", isOwn ? "justify-end" : "justify-start")}>
                    <div className={cn(
                      "max-w-[75%] relative",
                      isOwn ? "order-1" : "order-1"
                    )}>
                      {isEditing ? (
                        <div className="space-y-2">
                          <Textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="min-h-[60px]"
                            autoFocus
                          />
                          <div className="flex gap-1">
                            <Button size="sm" onClick={handleEditSave}><Check className="h-3 w-3" /></Button>
                            <Button size="sm" variant="outline" onClick={handleEditCancel}><X className="h-3 w-3" /></Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className={cn(
                            "px-4 py-2.5 rounded-2xl text-sm",
                            isOwn
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : "bg-muted rounded-bl-md"
                          )}>
                            <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                          </div>
                          <div className={cn(
                            "flex items-center gap-1.5 mt-1",
                            isOwn ? "justify-end" : "justify-start"
                          )}>
                            <span className="text-[10px] text-muted-foreground">
                              {formatDistanceToNow(new Date(msg.created_at), { addSuffix: true })}
                            </span>
                            {msg.is_edited && (
                              <span className="text-[10px] text-muted-foreground italic">edited</span>
                            )}
                          </div>
                          {isOwn && (
                            <div className="absolute -left-16 top-1/2 -translate-y-1/2 hidden group-hover:flex gap-1">
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => handleEditStart(msg)}>
                                <Edit2 className="h-3 w-3" />
                              </Button>
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => deleteMessage(msg.id)}>
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
              {typingUsers.length > 0 && (
                <div className="flex justify-start">
                  <div className="px-4 py-2 rounded-2xl bg-muted text-sm text-muted-foreground animate-pulse">
                    typing...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border bg-card">
          <div className="flex gap-2 items-end">
            <div className="flex-1 relative">
              <Textarea
                placeholder="Type a message..."
                value={messageText}
                onChange={handleTextChange}
                onKeyDown={handleKeyDown}
                className="min-h-[50px] max-h-[120px] resize-none pr-12"
                rows={1}
              />
              <Popover open={showEmojiPicker} onOpenChange={setShowEmojiPicker}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="absolute right-2 bottom-1.5 h-8 w-8" type="button">
                    <Smile className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0 border-0" align="end" side="top">
                  <EmojiPicker onEmojiClick={handleEmojiClick} />
                </PopoverContent>
              </Popover>
            </div>
            <Button onClick={handleSend} size="icon" className="shrink-0 h-[50px]">
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-200px)] min-h-[500px] rounded-lg border border-border overflow-hidden">
      <div className="h-full grid grid-cols-1 lg:grid-cols-[340px_1fr]">
        <div className={cn(showMobileChat ? "hidden lg:block" : "block")}>
          {renderConversationList()}
        </div>
        <div className={cn(!showMobileChat && !activeConversationId ? "hidden lg:block" : "block")}>
          {renderChatWindow()}
        </div>
      </div>
    </div>
  );
}
