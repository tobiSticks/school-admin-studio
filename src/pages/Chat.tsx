import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { MessageSquare, Shield, User as UserIcon } from 'lucide-react';
import { ChatProvider, useChat } from '@/contexts/ChatContext';
import { UserDirectory } from '@/components/chat/UserDirectory';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { AdminPanel } from '@/pages/chat/AdminPanel';
import { Button } from '@/components/ui/button';
import { User } from '@/types/chat';

const ChatContent: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, selectedConversation, setSelectedConversation, users, getUserById } = useChat();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showMobileChat, setShowMobileChat] = useState(false);

  // Handle conversation selection from Admin Panel
  useEffect(() => {
    if (selectedConversation) {
      const conversation = users.find(u => u.id !== currentUser?.id);
      if (conversation) {
        setSelectedUser(conversation);
        setShowMobileChat(true);
      }
      setSelectedConversation(null);
    }
  }, [selectedConversation, currentUser, users, setSelectedConversation]);

  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    setShowMobileChat(true);
  };

  const handleBack = () => {
    setShowMobileChat(false);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MessageSquare className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-lg font-semibold">School Chat</h1>
            <p className="text-xs text-muted-foreground">
              Logged in as: {currentUser?.name} ({currentUser?.role})
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/communication/chat')}
            className="gap-2"
          >
            <MessageSquare className="h-4 w-4" />
            <span className="hidden sm:inline">Messages</span>
          </Button>
          
          {currentUser?.role === 'admin' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/communication/chat/admin')}
              className="gap-2"
            >
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Admin Panel</span>
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <Routes>
          <Route
            path="/"
            element={
              <div className="h-full grid grid-cols-1 lg:grid-cols-[320px_1fr] xl:grid-cols-[380px_1fr]">
                {/* Directory - Hidden on mobile when chat is open */}
                <div className={`${showMobileChat ? 'hidden' : 'block'} lg:block border-r border-border`}>
                  <UserDirectory onSelectUser={handleSelectUser} />
                </div>

                {/* Chat Window */}
                <div className={`${!showMobileChat && !selectedUser ? 'hidden' : 'block'} lg:block`}>
                  {selectedUser ? (
                    <ChatWindow
                      otherUser={selectedUser}
                      onBack={handleBack}
                    />
                  ) : (
                    <div className="hidden lg:flex h-full items-center justify-center text-muted-foreground">
                      <div className="text-center space-y-2">
                        <UserIcon className="h-12 w-12 mx-auto opacity-50" />
                        <p>Select a user to start chatting</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            }
          />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </div>
    </div>
  );
};

const Chat: React.FC = () => {
  return (
    <ChatProvider>
      <ChatContent />
    </ChatProvider>
  );
};

export default Chat;
