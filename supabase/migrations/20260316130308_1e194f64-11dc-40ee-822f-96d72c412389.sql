
-- Chat conversations table
CREATE TABLE public.chat_conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Chat conversation participants
CREATE TABLE public.chat_conversation_participants (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.chat_conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  last_read_at TIMESTAMPTZ,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(conversation_id, user_id)
);

-- Chat messages
CREATE TABLE public.chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES public.chat_conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_edited BOOLEAN NOT NULL DEFAULT false,
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_chat_conversations_school ON public.chat_conversations(school_id);
CREATE INDEX idx_chat_participants_user ON public.chat_conversation_participants(user_id);
CREATE INDEX idx_chat_participants_conversation ON public.chat_conversation_participants(conversation_id);
CREATE INDEX idx_chat_messages_conversation ON public.chat_messages(conversation_id);
CREATE INDEX idx_chat_messages_sender ON public.chat_messages(sender_id);
CREATE INDEX idx_chat_messages_created ON public.chat_messages(created_at DESC);

-- Updated_at triggers
CREATE TRIGGER update_chat_conversations_updated_at
  BEFORE UPDATE ON public.chat_conversations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_chat_messages_updated_at
  BEFORE UPDATE ON public.chat_messages
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Helper function: check if user is participant in conversation
CREATE OR REPLACE FUNCTION public.user_is_chat_participant(_user_id UUID, _conversation_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.chat_conversation_participants
    WHERE user_id = _user_id AND conversation_id = _conversation_id
  )
$$;

-- Helper function: check if user is school admin for conversation's school
CREATE OR REPLACE FUNCTION public.user_is_chat_school_admin(_user_id UUID, _conversation_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.chat_conversations c
    JOIN public.user_school_assignments usa ON usa.school_id = c.school_id
    WHERE c.id = _conversation_id
    AND usa.user_id = _user_id
    AND usa.is_admin = true
  )
$$;

-- RLS Policies for chat_conversations
CREATE POLICY "Users can view conversations they participate in"
  ON public.chat_conversations FOR SELECT TO authenticated
  USING (
    public.user_is_chat_participant(auth.uid(), id)
    OR public.is_school_admin(auth.uid(), school_id)
    OR public.is_super_admin(auth.uid())
  );

CREATE POLICY "Authenticated users can create conversations in their school"
  ON public.chat_conversations FOR INSERT TO authenticated
  WITH CHECK (
    public.user_belongs_to_school(auth.uid(), school_id)
  );

-- RLS Policies for chat_conversation_participants
CREATE POLICY "Users can view participants of their conversations"
  ON public.chat_conversation_participants FOR SELECT TO authenticated
  USING (
    public.user_is_chat_participant(auth.uid(), conversation_id)
    OR public.user_is_chat_school_admin(auth.uid(), conversation_id)
    OR public.is_super_admin(auth.uid())
  );

CREATE POLICY "Users can add participants to conversations"
  ON public.chat_conversation_participants FOR INSERT TO authenticated
  WITH CHECK (
    public.user_is_chat_participant(auth.uid(), conversation_id)
    OR EXISTS (
      SELECT 1 FROM public.chat_conversations c
      WHERE c.id = conversation_id
      AND public.user_belongs_to_school(auth.uid(), c.school_id)
    )
  );

CREATE POLICY "Users can update their own participant record"
  ON public.chat_conversation_participants FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for chat_messages
CREATE POLICY "Users can view messages in their conversations"
  ON public.chat_messages FOR SELECT TO authenticated
  USING (
    public.user_is_chat_participant(auth.uid(), conversation_id)
    OR public.user_is_chat_school_admin(auth.uid(), conversation_id)
    OR public.is_super_admin(auth.uid())
  );

CREATE POLICY "Users can send messages to their conversations"
  ON public.chat_messages FOR INSERT TO authenticated
  WITH CHECK (
    sender_id = auth.uid()
    AND public.user_is_chat_participant(auth.uid(), conversation_id)
  );

CREATE POLICY "Users can edit their own messages"
  ON public.chat_messages FOR UPDATE TO authenticated
  USING (sender_id = auth.uid());

-- Enable realtime for chat_messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
