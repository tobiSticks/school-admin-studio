import React, { useState } from 'react';
import { Shield, MessageSquare, User as UserIcon, MessageCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useChat } from '@/contexts/ChatContext';
import { User, Message } from '@/types/chat';
import { format } from 'date-fns';
import { EditHistoryViewer } from '@/components/chat/EditHistoryViewer';
import { useNavigate } from 'react-router-dom';

export const AdminPanel: React.FC = () => {
  const navigate = useNavigate();
  const { users, getAllUserConversations, getAllUserMessages, getUserById, currentUser, setSelectedConversation, getOrCreateConversation, isUserChatting, getUserActiveChatWith } = useChat();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const handleStartChat = (user: User) => {
    if (currentUser) {
      const conversation = getOrCreateConversation(currentUser.id, user.id);
      setSelectedConversation(conversation.id);
      navigate('/communication/chat');
    }
  };

  if (currentUser?.role !== 'admin') {
    return (
      <div className="flex items-center justify-center h-full">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center gap-4">
              <Shield className="h-12 w-12 text-destructive" />
              <div>
                <h2 className="text-lg font-semibold">Access Denied</h2>
                <p className="text-sm text-muted-foreground mt-2">
                  Only administrators can access this panel.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const userMessages = selectedUser ? getAllUserMessages(selectedUser.id) : [];
  const userConversations = selectedUser ? getAllUserConversations(selectedUser.id) : [];

  return (
    <div className="h-full overflow-hidden">
      <div className="p-4 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-semibold">Admin Monitoring Panel</h1>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          View all user conversations and message history
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 h-[calc(100%-73px)]">
        {/* Users List */}
        <div className="border-r border-border overflow-y-auto">
          <div className="p-4 border-b border-border bg-muted/30">
            <h2 className="font-semibold flex items-center gap-2">
              <UserIcon className="h-4 w-4" />
              All Users
            </h2>
          </div>
          <div className="divide-y divide-border">
            {users.filter(u => u.id !== currentUser.id).map((user) => {
              const messageCount = getAllUserMessages(user.id).length;
              const convCount = getAllUserConversations(user.id).length;
              const isChatting = isUserChatting(user.id);
              const chattingWith = getUserActiveChatWith(user.id);
              
              return (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={`w-full p-4 text-left hover:bg-accent/50 transition-colors ${
                    selectedUser?.id === user.id ? 'bg-accent' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-medium text-primary">
                          {user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                      {user.isOnline && (
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
                      )}
                      {isChatting && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full border-2 border-background flex items-center justify-center">
                          <MessageSquare className="h-2.5 w-2.5 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{user.name}</div>
                      <div className="text-xs text-muted-foreground capitalize">{user.role}</div>
                      {user.isOnline && (
                        <div className="text-xs text-green-600 dark:text-green-400 mt-0.5">
                          {isChatting && chattingWith ? `Chatting with ${chattingWith}` : 'Online'}
                        </div>
                      )}
                      {!user.isOnline && (
                        <div className="text-xs text-muted-foreground mt-0.5">Offline</div>
                      )}
                      <div className="text-xs text-muted-foreground mt-1">
                        {convCount} conversations · {messageCount} messages
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStartChat(user);
                      }}
                      className="h-8 px-2"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Conversations */}
        <div className="border-r border-border overflow-y-auto">
          {selectedUser ? (
            <>
              <div className="p-4 border-b border-border bg-muted/30">
                <h2 className="font-semibold flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  {selectedUser.name}'s Conversations
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  {userConversations.length} total
                </p>
              </div>
              <div className="divide-y divide-border">
                {userConversations.map((conv) => {
                  const otherUserId = conv.participants.find(id => id !== selectedUser.id);
                  const otherUser = otherUserId ? getUserById(otherUserId) : null;
                  const convMessages = getAllUserMessages(selectedUser.id).filter(
                    m => m.conversationId === conv.id
                  );
                  
                  return (
                    <div key={conv.id} className="p-4 bg-background">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-xs font-medium text-primary">
                            {otherUser?.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">{otherUser?.name || 'Unknown'}</div>
                          <div className="text-xs text-muted-foreground">{convMessages.length} messages</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>Select a user to view conversations</p>
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="overflow-y-auto">
          {selectedUser ? (
            <>
              <div className="p-4 border-b border-border bg-muted/30 sticky top-0">
                <h2 className="font-semibold">All Messages</h2>
                <p className="text-xs text-muted-foreground mt-1">
                  {userMessages.length} total messages (including deleted)
                </p>
              </div>
              <div className="p-4 space-y-4">
                {userMessages.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    No messages found
                  </div>
                ) : (
                  userMessages.map((message) => {
                    const otherUserId = message.senderId === selectedUser.id ? message.receiverId : message.senderId;
                    const otherUser = getUserById(otherUserId);
                    const isSent = message.senderId === selectedUser.id;
                    
                    return (
                      <Card key={message.id} className={message.isDeleted ? 'border-destructive/50' : ''}>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm flex items-center justify-between">
                            <span>
                              {isSent ? 'To' : 'From'}: {otherUser?.name || 'Unknown'}
                            </span>
                            <span className="text-xs font-normal text-muted-foreground">
                              {format(new Date(message.timestamp), 'PPp')}
                            </span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {message.isDeleted && (
                            <div className="text-xs text-destructive font-medium mb-2">
                              🗑️ DELETED {message.deletedAt ? format(new Date(message.deletedAt), 'PPp') : ''}
                            </div>
                          )}
                          <p className="text-sm whitespace-pre-wrap break-words">
                            {message.content}
                          </p>
                          {message.isEdited && (
                            <div className="flex items-center justify-between pt-2 border-t">
                              <span className="text-xs text-muted-foreground italic">
                                Edited · {message.editHistory.length} version(s)
                              </span>
                              <button
                                onClick={() => {
                                  setSelectedMessage(message);
                                  setShowHistory(true);
                                }}
                                className="text-xs text-primary hover:underline"
                              >
                                View History
                              </button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>Select a user to view messages</p>
            </div>
          )}
        </div>
      </div>

      {selectedMessage && (
        <EditHistoryViewer
          message={selectedMessage}
          open={showHistory}
          onClose={() => {
            setShowHistory(false);
            setSelectedMessage(null);
          }}
        />
      )}
    </div>
  );
};
