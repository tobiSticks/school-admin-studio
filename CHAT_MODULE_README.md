# Chat Module - README

## Overview
A fully responsive, frontend-only chat module for a Nigerian school management system. Built with React, TypeScript, HTML5, and CSS.

## Features

### Core Functionality
- **One-to-One Messaging**: Text-only conversations between staff, students, and parents
- **User Directory**: Searchable, filterable directory of all users
- **Message Editing**: Users can edit their own messages with full version history
- **Message Deletion**: Users can delete their messages within 24 hours (Admin can delete anytime)
- **Edit History Tracking**: View all previous versions of edited messages
- **Clickable Links**: URLs in messages automatically become clickable
- **Admin Monitoring**: Admin can view all conversations, messages, and edit history

### User Roles
- **Admin**: Full access to all chats and monitoring panel
- **Staff**: Can chat with students, parents, and other staff
- **Student**: Can chat with staff and parents
- **Parent**: Can chat with staff and students

### Responsive Design
- **Mobile (320-430px)**: Directory and chat on separate screens with slide navigation
- **Tablets**: Split view with directory on left, chat on right
- **Laptops/Desktops**: Comfortable 2-column layout with auto-expanding chat window

## Project Structure

```
src/
├── types/chat.ts                   # TypeScript interfaces
├── data/chat-mock.ts               # Mock data
├── contexts/ChatContext.tsx        # State management
├── components/chat/
│   ├── UserDirectory.tsx           # User list with search/filter
│   ├── ChatWindow.tsx              # Main chat interface
│   ├── MessageItem.tsx             # Individual message component
│   ├── EditHistoryViewer.tsx      # Modal for edit history
│   └── EditMessageDialog.tsx      # Modal for editing messages
└── pages/
    ├── Chat.tsx                    # Main chat page with routing
    └── chat/
        └── AdminPanel.tsx          # Admin monitoring interface
```

## How to Run

1. Navigate to `/chat` in your browser
2. The default user is logged in as Admin
3. Select a user from the directory to start chatting
4. Click "Admin Panel" to access monitoring features (Admin only)

## Mock Data

All data is stored in memory using React Context. The mock data includes:
- 8 users (1 admin, 2 staff, 3 students, 2 parents)
- 2 sample conversations
- 5 sample messages (including edited messages)

## Key Functions (ChatContext)

### For Users
- `sendMessage(receiverId, content)` - Send a new message
- `editMessage(messageId, newContent)` - Edit an existing message
- `deleteMessage(messageId)` - Delete a message (24hr window for users)
- `getConversationMessages(conversationId)` - Get all messages in a conversation
- `canDeleteMessage(message)` - Check if user can delete a message

### For Admin
- `getAllUserConversations(userId)` - Get all conversations for a user
- `getAllUserMessages(userId)` - Get all messages (including deleted) for a user
- `getMessageEditHistory(messageId)` - Get edit history for a message

## Backend Integration Guide

When you're ready to add a backend, replace these mock functions with API calls:

1. **Authentication**: Replace `currentUser` with real auth state
2. **User Management**: Replace `mockUsers` with API endpoint
3. **Messaging**: Replace these functions with API endpoints:
   - `sendMessage()` → `POST /api/messages`
   - `editMessage()` → `PUT /api/messages/:id`
   - `deleteMessage()` → `DELETE /api/messages/:id`
   - `getConversationMessages()` → `GET /api/conversations/:id/messages`
4. **Real-time Updates**: Add WebSocket or polling for live message updates

## Design Features

- Clean, WhatsApp-style layout
- Smooth scrolling to latest messages
- Clear timestamps on every message
- Edit markers and history access
- Admin notice banner for non-admin users
- Responsive breakpoints for all screen sizes
- Auto-expanding text areas
- Color-coded user role badges

## Security Notes

- Admin monitoring is clearly communicated to users
- Message deletion has time restrictions (24 hours for regular users)
- Admin can see all deleted messages and edit history
- All timestamps are stored in ISO format for consistency

## Navigation

- `/chat` - Main chat interface
- `/chat/admin` - Admin monitoring panel (admin only)

## Technologies Used

- React 18
- TypeScript
- Tailwind CSS (via design system)
- React Router DOM
- date-fns (for date formatting)
- Radix UI components (Dialog, Textarea, etc.)
