import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { User, Message, Conversation, MessageVersion, TypingState } from '@/types/chat';
import { playNotificationSound, showDesktopNotification, requestNotificationPermission } from '@/utils/notifications';
import { mockUsers, mockMessages, mockConversations } from '@/data/chat-mock';

interface ChatContextType {
  users: User[];
  conversations: Conversation[];
  messages: Message[];
  currentUser: User | null;
  selectedConversation: string | null;
  activeChats: Map<string, string>; // userId -> conversationId they're currently viewing
  typingUsers: TypingState[];
  setCurrentUser: (user: User) => void;
  setSelectedConversation: (conversationId: string | null) => void;
  setActiveChat: (userId: string, conversationId: string | null) => void;
  setTyping: (userId: string, conversationId: string, isTyping: boolean) => void;
  sendMessage: (receiverId: string, content: string) => void;
  editMessage: (messageId: string, newContent: string) => void;
  deleteMessage: (messageId: string) => void;
  getConversationMessages: (conversationId: string) => Message[];
  getOrCreateConversation: (userId1: string, userId2: string) => Conversation;
  getUserById: (userId: string) => User | undefined;
  getMessageEditHistory: (messageId: string) => MessageVersion[];
  canDeleteMessage: (message: Message) => boolean;
  getAllUserConversations: (userId: string) => Conversation[];
  getAllUserMessages: (userId: string) => Message[];
  isUserChatting: (userId: string) => boolean;
  getUserActiveChatWith: (userId: string) => string | null;
  markMessagesAsRead: (conversationId: string) => void;
  getTypingUsersInConversation: (conversationId: string) => User[];
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [users] = useState<User[]>(mockUsers);
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [currentUser, setCurrentUser] = useState<User | null>(mockUsers[0]); // Default to admin
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [activeChats, setActiveChats] = useState<Map<string, string>>(new Map());
  const [typingUsers, setTypingUsers] = useState<TypingState[]>([]);

  // Request notification permission on mount
  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const getUserById = (userId: string) => users.find(u => u.id === userId);

  const getOrCreateConversation = (userId1: string, userId2: string): Conversation => {
    const existing = conversations.find(
      c =>
        (c.participants.includes(userId1) && c.participants.includes(userId2))
    );

    if (existing) return existing;

    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      participants: [userId1, userId2],
      lastMessageTime: new Date().toISOString(),
      unreadCount: 0,
    };

    setConversations(prev => [...prev, newConv]);
    return newConv;
  };

  const getConversationMessages = (conversationId: string) => {
    return messages
      .filter(m => m.conversationId === conversationId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  };

  const sendMessage = (receiverId: string, content: string) => {
    if (!currentUser) return;

    const conversation = getOrCreateConversation(currentUser.id, receiverId);
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId: conversation.id,
      senderId: currentUser.id,
      receiverId,
      content,
      timestamp: new Date().toISOString(),
      isEdited: false,
      editHistory: [],
      isDeleted: false,
    };

    setMessages(prev => [...prev, newMessage]);
    setConversations(prev =>
      prev.map(c =>
        c.id === conversation.id
          ? { ...c, lastMessageTime: newMessage.timestamp }
          : c
      )
    );

    // Clear typing state when message is sent
    setTyping(currentUser.id, conversation.id, false);

    // Send notification to receiver if they're not actively viewing this chat
    const receiverActiveChat = activeChats.get(receiverId);
    if (receiverActiveChat !== conversation.id) {
      const sender = getUserById(currentUser.id);
      playNotificationSound();
      showDesktopNotification(
        `New message from ${sender?.name || 'Unknown'}`,
        {
          body: content.substring(0, 100) + (content.length > 100 ? '...' : ''),
          tag: conversation.id,
        }
      );
    }
  };

  const editMessage = (messageId: string, newContent: string) => {
    setMessages(prev =>
      prev.map(msg => {
        if (msg.id === messageId) {
          const newVersion: MessageVersion = {
            content: msg.content,
            editedAt: new Date().toISOString(),
          };
          return {
            ...msg,
            content: newContent,
            isEdited: true,
            editHistory: [...msg.editHistory, newVersion],
          };
        }
        return msg;
      })
    );
  };

  const deleteMessage = (messageId: string) => {
    setMessages(prev =>
      prev.map(msg =>
        msg.id === messageId
          ? { ...msg, isDeleted: true, deletedAt: new Date().toISOString() }
          : msg
      )
    );
  };

  const canDeleteMessage = (message: Message): boolean => {
    if (!currentUser) return false;
    
    // Admin can always delete
    if (currentUser.role === 'admin') return true;
    
    // Users can delete their own messages within 24 hours
    if (message.senderId === currentUser.id) {
      const messageTime = new Date(message.timestamp).getTime();
      const now = Date.now();
      const hoursPassed = (now - messageTime) / (1000 * 60 * 60);
      return hoursPassed < 24;
    }
    
    return false;
  };

  const getMessageEditHistory = (messageId: string) => {
    const message = messages.find(m => m.id === messageId);
    return message?.editHistory || [];
  };

  const getAllUserConversations = (userId: string): Conversation[] => {
    return conversations.filter(c => c.participants.includes(userId));
  };

  const getAllUserMessages = (userId: string): Message[] => {
    return messages.filter(m => m.senderId === userId || m.receiverId === userId);
  };

  const setActiveChat = useCallback((userId: string, conversationId: string | null) => {
    setActiveChats(prev => {
      const newMap = new Map(prev);
      if (conversationId === null) {
        newMap.delete(userId);
      } else {
        newMap.set(userId, conversationId);
      }
      return newMap;
    });
  }, []);

  const isUserChatting = (userId: string): boolean => {
    return activeChats.has(userId);
  };

  const getUserActiveChatWith = (userId: string): string | null => {
    const conversationId = activeChats.get(userId);
    if (!conversationId) return null;
    
    const conversation = conversations.find(c => c.id === conversationId);
    if (!conversation) return null;
    
    const otherUserId = conversation.participants.find(id => id !== userId);
    const otherUser = getUserById(otherUserId || '');
    return otherUser?.name || null;
  };

  const markMessagesAsRead = useCallback((conversationId: string) => {
    if (!currentUser) return;
    
    setMessages(prev =>
      prev.map(msg => {
        // Mark message as read if it's in this conversation, sent to current user, and not already read
        if (
          msg.conversationId === conversationId &&
          msg.receiverId === currentUser.id &&
          !msg.readAt
        ) {
          return { ...msg, readAt: new Date().toISOString() };
        }
        return msg;
      })
    );
  }, [currentUser]);

  const setTyping = useCallback((userId: string, conversationId: string, isTyping: boolean) => {
    setTypingUsers(prev => {
      if (isTyping) {
        // Add or update typing state
        const filtered = prev.filter(t => t.userId !== userId || t.conversationId !== conversationId);
        return [...filtered, { userId, conversationId }];
      } else {
        // Remove typing state
        return prev.filter(t => t.userId !== userId || t.conversationId !== conversationId);
      }
    });
  }, []);

  const getTypingUsersInConversation = useCallback((conversationId: string): User[] => {
    const typingInConv = typingUsers.filter(t => t.conversationId === conversationId);
    return typingInConv
      .map(t => getUserById(t.userId))
      .filter((user): user is User => user !== undefined);
  }, [typingUsers, users]);

  return (
    <ChatContext.Provider
      value={{
        users,
        conversations,
        messages,
        currentUser,
        selectedConversation,
        activeChats,
        typingUsers,
        setCurrentUser,
        setSelectedConversation,
        setActiveChat,
        setTyping,
        sendMessage,
        editMessage,
        deleteMessage,
        getConversationMessages,
        getOrCreateConversation,
        getUserById,
        getMessageEditHistory,
        canDeleteMessage,
        getAllUserConversations,
        getAllUserMessages,
        isUserChatting,
        getUserActiveChatWith,
        markMessagesAsRead,
        getTypingUsersInConversation,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within ChatProvider');
  }
  return context;
};
