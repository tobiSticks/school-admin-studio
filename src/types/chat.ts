export type UserRole = 'admin' | 'staff' | 'student' | 'parent';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  isOnline?: boolean;
}

export interface MessageVersion {
  content: string;
  editedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: string;
  isEdited: boolean;
  editHistory: MessageVersion[];
  isDeleted: boolean;
  deletedAt?: string;
  readAt?: string;
}

export interface Conversation {
  id: string;
  participants: string[]; // user IDs
  lastMessage?: Message;
  lastMessageTime: string;
  unreadCount: number;
}

export interface TypingState {
  userId: string;
  conversationId: string;
}

export interface ChatState {
  users: User[];
  conversations: Conversation[];
  messages: Message[];
  currentUser: User | null;
  selectedConversation: string | null;
  typingUsers: TypingState[];
}
