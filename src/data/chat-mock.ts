import { User, Message, Conversation } from '@/types/chat';

export const mockUsers: User[] = [
  {
    id: 'admin-1',
    name: 'Admin User',
    email: 'admin@school.edu.ng',
    role: 'admin',
    isOnline: true,
  },
  {
    id: 'staff-1',
    name: 'Mrs. Adebayo',
    email: 'adebayo@school.edu.ng',
    role: 'staff',
    isOnline: true,
  },
  {
    id: 'staff-2',
    name: 'Mr. Okonkwo',
    email: 'okonkwo@school.edu.ng',
    role: 'staff',
    isOnline: false,
  },
  {
    id: 'student-1',
    name: 'Chioma Eze',
    email: 'chioma.eze@student.school.edu.ng',
    role: 'student',
    isOnline: true,
  },
  {
    id: 'student-2',
    name: 'Emeka Nwosu',
    email: 'emeka.nwosu@student.school.edu.ng',
    role: 'student',
    isOnline: false,
  },
  {
    id: 'student-3',
    name: 'Fatima Ibrahim',
    email: 'fatima.ibrahim@student.school.edu.ng',
    role: 'student',
    isOnline: true,
  },
  {
    id: 'parent-1',
    name: 'Mr. Eze (Parent)',
    email: 'eze.parent@gmail.com',
    role: 'parent',
    isOnline: false,
  },
  {
    id: 'parent-2',
    name: 'Mrs. Nwosu (Parent)',
    email: 'nwosu.parent@gmail.com',
    role: 'parent',
    isOnline: true,
  },
];

export const mockMessages: Message[] = [
  {
    id: 'msg-1',
    conversationId: 'conv-1',
    senderId: 'staff-1',
    receiverId: 'parent-1',
    content: 'Good morning Mr. Eze. I wanted to discuss Chioma\'s recent progress.',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    isEdited: false,
    editHistory: [],
    isDeleted: false,
  },
  {
    id: 'msg-2',
    conversationId: 'conv-1',
    senderId: 'parent-1',
    receiverId: 'staff-1',
    content: 'Good morning Mrs. Adebayo. Yes, please. How is she doing?',
    timestamp: new Date(Date.now() - 3000000).toISOString(),
    isEdited: false,
    editHistory: [],
    isDeleted: false,
  },
  {
    id: 'msg-3',
    conversationId: 'conv-1',
    senderId: 'staff-1',
    receiverId: 'parent-1',
    content: 'She has shown excellent improvement in Mathematics this term!',
    timestamp: new Date(Date.now() - 2400000).toISOString(),
    isEdited: true,
    editHistory: [
      {
        content: 'She has shown great improvement in Mathematics this term.',
        editedAt: new Date(Date.now() - 2300000).toISOString(),
      },
    ],
    isDeleted: false,
  },
  {
    id: 'msg-4',
    conversationId: 'conv-2',
    senderId: 'student-1',
    receiverId: 'staff-1',
    content: 'Good afternoon Ma. I wanted to ask about the assignment.',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    isEdited: false,
    editHistory: [],
    isDeleted: false,
  },
  {
    id: 'msg-5',
    conversationId: 'conv-2',
    senderId: 'staff-1',
    receiverId: 'student-1',
    content: 'Hello Chioma. Which assignment are you referring to?',
    timestamp: new Date(Date.now() - 900000).toISOString(),
    isEdited: false,
    editHistory: [],
    isDeleted: false,
  },
];

export const mockConversations: Conversation[] = [
  {
    id: 'conv-1',
    participants: ['staff-1', 'parent-1'],
    lastMessageTime: new Date(Date.now() - 2400000).toISOString(),
    unreadCount: 0,
  },
  {
    id: 'conv-2',
    participants: ['staff-1', 'student-1'],
    lastMessageTime: new Date(Date.now() - 900000).toISOString(),
    unreadCount: 1,
  },
];
