import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ChatParticipant {
  user_id: string;
  full_name: string;
  email: string;
  avatar_url?: string;
}

export interface ChatConversation {
  id: string;
  school_id: string;
  created_at: string;
  updated_at: string;
  participants: ChatParticipant[];
  last_message?: ChatMessage;
  unread_count: number;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  is_edited: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  sender_name?: string;
  sender_email?: string;
}

export interface SchoolUser {
  user_id: string;
  full_name: string;
  email: string;
  avatar_url?: string;
  role?: string;
}

export function useChatDB() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [schoolUsers, setSchoolUsers] = useState<SchoolUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [currentSchoolId, setCurrentSchoolId] = useState<string | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const typingChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const presenceChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const { toast } = useToast();

  // Initialize: get current user and school
  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setCurrentUserId(user.id);

      const { data: schoolData } = await supabase.rpc('get_user_school_id', { _user_id: user.id });
      if (schoolData) {
        setCurrentSchoolId(schoolData);
      }
    };
    init();
  }, []);

  // Fetch school users for directory
  const fetchSchoolUsers = useCallback(async () => {
    if (!currentSchoolId || !currentUserId) return;

    const { data, error } = await supabase
      .from('user_school_assignments')
      .select('user_id, role, is_admin')
      .eq('school_id', currentSchoolId);

    if (error) {
      console.error('Error fetching school users:', error);
      return;
    }

    if (!data || data.length === 0) return;

    const userIds = data.map(d => d.user_id).filter(id => id !== currentUserId);
    
    if (userIds.length === 0) {
      setSchoolUsers([]);
      return;
    }

    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('user_id, full_name, email, avatar_url')
      .in('user_id', userIds);

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      return;
    }

    const roleMap = new Map(data.map(d => [d.user_id, d.role]));
    
    const users: SchoolUser[] = (profiles || []).map(p => ({
      user_id: p.user_id,
      full_name: p.full_name || p.email || 'Unknown',
      email: p.email || '',
      avatar_url: p.avatar_url || undefined,
      role: roleMap.get(p.user_id) || undefined,
    }));

    setSchoolUsers(users);
  }, [currentSchoolId, currentUserId]);

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    if (!currentUserId) return;

    setLoading(true);

    // Get conversation IDs for current user
    const { data: participations, error: partError } = await supabase
      .from('chat_conversation_participants')
      .select('conversation_id, last_read_at')
      .eq('user_id', currentUserId);

    if (partError) {
      console.error('Error fetching participations:', partError);
      setLoading(false);
      return;
    }

    if (!participations || participations.length === 0) {
      setConversations([]);
      setLoading(false);
      return;
    }

    const convIds = participations.map(p => p.conversation_id);
    const lastReadMap = new Map(participations.map(p => [p.conversation_id, p.last_read_at]));

    // Fetch conversations
    const { data: convos, error: convError } = await supabase
      .from('chat_conversations')
      .select('*')
      .in('id', convIds)
      .order('updated_at', { ascending: false });

    if (convError) {
      console.error('Error fetching conversations:', convError);
      setLoading(false);
      return;
    }

    // Fetch all participants for these conversations
    const { data: allParticipants } = await supabase
      .from('chat_conversation_participants')
      .select('conversation_id, user_id')
      .in('conversation_id', convIds);

    // Get unique user IDs for profile lookup
    const allUserIds = [...new Set((allParticipants || []).map(p => p.user_id))];
    
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, full_name, email, avatar_url')
      .in('user_id', allUserIds);

    const profileMap = new Map((profiles || []).map(p => [p.user_id, p]));

    // Fetch last message for each conversation
    const conversationsWithDetails: ChatConversation[] = await Promise.all(
      (convos || []).map(async (conv) => {
        const { data: lastMsg } = await supabase
          .from('chat_messages')
          .select('*')
          .eq('conversation_id', conv.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        // Count unread messages
        const lastRead = lastReadMap.get(conv.id);
        let unreadCount = 0;
        if (lastRead) {
          const { count } = await supabase
            .from('chat_messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conv.id)
            .neq('sender_id', currentUserId)
            .gt('created_at', lastRead);
          unreadCount = count || 0;
        } else {
          const { count } = await supabase
            .from('chat_messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conv.id)
            .neq('sender_id', currentUserId);
          unreadCount = count || 0;
        }

        const participants: ChatParticipant[] = (allParticipants || [])
          .filter(p => p.conversation_id === conv.id)
          .map(p => {
            const profile = profileMap.get(p.user_id);
            return {
              user_id: p.user_id,
              full_name: profile?.full_name || profile?.email || 'Unknown',
              email: profile?.email || '',
              avatar_url: profile?.avatar_url || undefined,
            };
          });

        let lastMessage: ChatMessage | undefined;
        if (lastMsg) {
          const senderProfile = profileMap.get(lastMsg.sender_id);
          lastMessage = {
            ...lastMsg,
            sender_name: senderProfile?.full_name || 'Unknown',
            sender_email: senderProfile?.email || '',
          };
        }

        return {
          ...conv,
          participants,
          last_message: lastMessage,
          unread_count: unreadCount,
        };
      })
    );

    // Sort by last message time
    conversationsWithDetails.sort((a, b) => {
      const aTime = a.last_message?.created_at || a.created_at;
      const bTime = b.last_message?.created_at || b.created_at;
      return new Date(bTime).getTime() - new Date(aTime).getTime();
    });

    setConversations(conversationsWithDetails);
    setLoading(false);
  }, [currentUserId]);

  // Fetch messages for active conversation
  const fetchMessages = useCallback(async (conversationId: string) => {
    setMessagesLoading(true);

    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
      setMessagesLoading(false);
      return;
    }

    // Enrich with sender info
    const senderIds = [...new Set((data || []).map(m => m.sender_id))];
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, full_name, email')
      .in('user_id', senderIds);

    const profileMap = new Map((profiles || []).map(p => [p.user_id, p]));

    const enrichedMessages: ChatMessage[] = (data || []).map(m => {
      const profile = profileMap.get(m.sender_id);
      return {
        ...m,
        sender_name: profile?.full_name || 'Unknown',
        sender_email: profile?.email || '',
      };
    });

    setMessages(enrichedMessages);
    setMessagesLoading(false);

    // Mark as read
    if (currentUserId) {
      await supabase
        .from('chat_conversation_participants')
        .update({ last_read_at: new Date().toISOString() })
        .eq('conversation_id', conversationId)
        .eq('user_id', currentUserId);
    }
  }, [currentUserId]);

  // Load conversations and users when ready
  useEffect(() => {
    if (currentUserId && currentSchoolId) {
      fetchConversations();
      fetchSchoolUsers();
    }
  }, [currentUserId, currentSchoolId, fetchConversations, fetchSchoolUsers]);

  // Load messages when active conversation changes
  useEffect(() => {
    if (activeConversationId) {
      fetchMessages(activeConversationId);
    } else {
      setMessages([]);
    }
  }, [activeConversationId, fetchMessages]);

  // Realtime subscription for new messages
  useEffect(() => {
    if (!currentUserId) return;

    const channel = supabase
      .channel('chat-messages-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_messages',
        },
        async (payload) => {
          if (payload.eventType === 'INSERT') {
            const newMsg = payload.new as any;
            
            // If it's in the active conversation, add to messages
            if (newMsg.conversation_id === activeConversationId) {
              const { data: profile } = await supabase
                .from('profiles')
                .select('full_name, email')
                .eq('user_id', newMsg.sender_id)
                .single();

              const enrichedMsg: ChatMessage = {
                ...newMsg,
                sender_name: profile?.full_name || 'Unknown',
                sender_email: profile?.email || '',
              };

              setMessages(prev => {
                if (prev.find(m => m.id === enrichedMsg.id)) return prev;
                return [...prev, enrichedMsg];
              });

              // Mark as read since we're viewing
              if (newMsg.sender_id !== currentUserId) {
                await supabase
                  .from('chat_conversation_participants')
                  .update({ last_read_at: new Date().toISOString() })
                  .eq('conversation_id', newMsg.conversation_id)
                  .eq('user_id', currentUserId);
              }
            }

            // Refresh conversations list
            fetchConversations();
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as any;
            setMessages(prev => prev.map(m => 
              m.id === updated.id ? { ...m, ...updated } : m
            ));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUserId, activeConversationId, fetchConversations]);

  // Typing indicator channel
  useEffect(() => {
    if (!activeConversationId || !currentUserId) return;

    const channel = supabase.channel(`typing-${activeConversationId}`);
    
    channel
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload.user_id !== currentUserId) {
          setTypingUsers(prev => {
            if (!prev.includes(payload.user_id)) return [...prev, payload.user_id];
            return prev;
          });
          // Clear after 3 seconds
          setTimeout(() => {
            setTypingUsers(prev => prev.filter(id => id !== payload.user_id));
          }, 3000);
        }
      })
      .subscribe();

    typingChannelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      typingChannelRef.current = null;
    };
  }, [activeConversationId, currentUserId]);

  // Online presence
  useEffect(() => {
    if (!currentSchoolId || !currentUserId) return;

    const channel = supabase.channel(`presence-${currentSchoolId}`, {
      config: { presence: { key: currentUserId } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        setOnlineUsers(new Set(Object.keys(state)));
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ user_id: currentUserId, online_at: new Date().toISOString() });
        }
      });

    presenceChannelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      presenceChannelRef.current = null;
    };
  }, [currentSchoolId, currentUserId]);

  // Send typing indicator
  const sendTypingIndicator = useCallback(() => {
    if (typingChannelRef.current && currentUserId) {
      typingChannelRef.current.send({
        type: 'broadcast',
        event: 'typing',
        payload: { user_id: currentUserId },
      });
    }
  }, [currentUserId]);

  // Start or get existing 1:1 conversation
  const startConversation = useCallback(async (otherUserId: string): Promise<string | null> => {
    if (!currentUserId || !currentSchoolId) return null;

    // Check if conversation already exists between these two users
    const { data: myParticipations } = await supabase
      .from('chat_conversation_participants')
      .select('conversation_id')
      .eq('user_id', currentUserId);

    if (myParticipations && myParticipations.length > 0) {
      const myConvIds = myParticipations.map(p => p.conversation_id);
      
      const { data: otherParticipations } = await supabase
        .from('chat_conversation_participants')
        .select('conversation_id')
        .eq('user_id', otherUserId)
        .in('conversation_id', myConvIds);

      if (otherParticipations && otherParticipations.length > 0) {
        // Check if it's a 1:1 (only 2 participants)
        for (const op of otherParticipations) {
          const { count } = await supabase
            .from('chat_conversation_participants')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', op.conversation_id);
          
          if (count === 2) {
            setActiveConversationId(op.conversation_id);
            return op.conversation_id;
          }
        }
      }
    }

    // Create new conversation
    const { data: conv, error: convError } = await supabase
      .from('chat_conversations')
      .insert({ school_id: currentSchoolId })
      .select()
      .single();

    if (convError || !conv) {
      toast({ title: 'Error', description: 'Failed to create conversation', variant: 'destructive' });
      return null;
    }

    // Add both participants
    const { error: partError } = await supabase
      .from('chat_conversation_participants')
      .insert([
        { conversation_id: conv.id, user_id: currentUserId },
        { conversation_id: conv.id, user_id: otherUserId },
      ]);

    if (partError) {
      toast({ title: 'Error', description: 'Failed to add participants', variant: 'destructive' });
      return null;
    }

    setActiveConversationId(conv.id);
    await fetchConversations();
    return conv.id;
  }, [currentUserId, currentSchoolId, fetchConversations, toast]);

  // Send message
  const sendMessage = useCallback(async (content: string) => {
    if (!activeConversationId || !currentUserId || !content.trim()) return;

    const { error } = await supabase
      .from('chat_messages')
      .insert({
        conversation_id: activeConversationId,
        sender_id: currentUserId,
        content: content.trim(),
      });

    if (error) {
      toast({ title: 'Error', description: 'Failed to send message', variant: 'destructive' });
    }
  }, [activeConversationId, currentUserId, toast]);

  // Edit message
  const editMessage = useCallback(async (messageId: string, newContent: string) => {
    const { error } = await supabase
      .from('chat_messages')
      .update({ content: newContent, is_edited: true })
      .eq('id', messageId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to edit message', variant: 'destructive' });
    }
  }, [toast]);

  // Delete message (soft delete)
  const deleteMessage = useCallback(async (messageId: string) => {
    const { error } = await supabase
      .from('chat_messages')
      .update({ is_deleted: true, content: '' })
      .eq('id', messageId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to delete message', variant: 'destructive' });
    }
  }, [toast]);

  // Get other participant in 1:1 conversation
  const getOtherParticipant = useCallback((conversation: ChatConversation): ChatParticipant | undefined => {
    return conversation.participants.find(p => p.user_id !== currentUserId);
  }, [currentUserId]);

  return {
    conversations,
    activeConversationId,
    setActiveConversationId,
    messages,
    schoolUsers,
    loading,
    messagesLoading,
    currentUserId,
    currentSchoolId,
    typingUsers,
    onlineUsers,
    sendTypingIndicator,
    startConversation,
    sendMessage,
    editMessage,
    deleteMessage,
    getOtherParticipant,
    fetchConversations,
  };
}
