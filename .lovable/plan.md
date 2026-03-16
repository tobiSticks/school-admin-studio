

## Advanced Communication Module -- Database-Backed Real-Time Chat

### Problem
The current chat system is entirely mock-based (hardcoded arrays in `ChatContext.tsx`, mock data in `chat-mock.ts`). Portal "Messages" tabs show static teacher messages with no real send capability. No database tables exist for messaging. Users across different portals cannot communicate.

### Architecture

**Database**: 2 new tables with realtime enabled, scoped to `school_id`

**`chat_conversations`**: id, school_id, created_at, updated_at  
**`chat_conversation_participants`**: id, conversation_id (FK), user_id (references auth.users), joined_at  
**`chat_messages`**: id, conversation_id (FK), sender_id (references auth.users), content, is_edited, is_deleted, created_at, updated_at

RLS: All use `user_belongs_to_school()` for school scoping. Users can only read conversations they participate in and send messages to conversations they're in. Enable realtime on `chat_messages`.

### Data Hook: `useChatDB.ts`
- Fetch conversations for the authenticated user (join with profiles for display names/avatars)
- Send/edit/delete messages with optimistic updates
- Realtime subscription on `chat_messages` for live updates
- Start new conversation by selecting a user from the school
- Mark messages as read (track via `read_at` on messages or a separate read receipts approach -- use a `last_read_at` column on `chat_conversation_participants` for simplicity)
- Typing indicators via Supabase Realtime broadcast (no DB table needed)
- Online presence via Realtime presence

### UI Changes

#### 1. Rebuild `/communication/chat` (main admin chat page)
- Replace `ChatContext`/mock data with `useChatDB` hook
- **Left panel**: Conversation list from DB (sorted by last message time), search users to start new chat
- **Right panel**: Message thread with realtime updates, emoji picker (keep existing), edit/delete
- Keep admin monitoring capability (admin can view all school conversations)

#### 2. Shared `PortalChatTab` component
Create a reusable `src/modules/user-portals/shared/components/PortalChatTab.tsx` that:
- Uses the same `useChatDB` hook
- Shows the authenticated user's conversations
- Allows starting new chats with any school member
- Full send/receive/edit/delete capability
- Replaces the static "Messages from Teachers" content in each portal

#### 3. Wire into every portal
Replace the mock "Messages" tab content in:
- **Parent portal** (`Index.tsx` lines 730-781) -- replace static teacherMessages with `<PortalChatTab />`
- **Student portal** (`Index.tsx` messages tab) -- same replacement
- **Teacher portal** -- add messages tab with `<PortalChatTab />`
- Add "Messages" nav item + tab to portals that don't have one yet (Principal, VP, Bursar, Accountant) in `PortalLayout.tsx`

#### 4. Sidebar -- already exists
The "Communication" sidebar group already has "Chat" at `/communication/chat`. No sidebar changes needed.

### Files to Create
- Migration SQL (3 tables + RLS + realtime)
- `src/hooks/useChatDB.ts` -- central chat data hook
- `src/modules/user-portals/shared/components/PortalChatTab.tsx` -- reusable chat UI for portals

### Files to Modify
- `src/pages/Chat.tsx` -- rewire to `useChatDB`, remove mock dependency
- `src/components/chat/UserDirectory.tsx` -- fetch real users from profiles table
- `src/components/chat/ChatWindow.tsx` -- wire to DB messages + realtime
- `src/modules/user-portals/parent-portal/pages/Index.tsx` -- replace messages tab
- `src/modules/user-portals/student-portal/pages/Index.tsx` -- replace messages tab
- `src/components/PortalLayout.tsx` -- add "Messages" nav to portals missing it (principal, VP, bursar, accountant)
- Portal Index files for principal, VP, bursar, accountant -- add messages tab content

### Files to Delete
- `src/data/chat-mock.ts`
- `src/contexts/ChatContext.tsx` (replaced by `useChatDB`)

### Key Design Decisions
- Conversations are 1:1 between any two school members (not group chat for now)
- All users in the same school can message each other regardless of portal role
- Admin monitoring: admins can query all conversations for their school
- Typing indicators use Supabase Realtime broadcast channels (ephemeral, no DB writes)
- Online presence uses Supabase Realtime presence API

