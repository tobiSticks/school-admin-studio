import { useState } from "react";
import { MessageSquare, Search, Clock, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message {
  id: number;
  senderId: number;
  senderName: string;
  receiverId: number;
  receiverName: string;
  message: string;
  timestamp: string;
}

interface Conversation {
  id: number;
  participant1: { id: number; name: string; };
  participant2: { id: number; name: string; };
  lastMessage: string;
  lastMessageTime: string;
  messageCount: number;
}

const mockConversations: Conversation[] = [
  {
    id: 1,
    participant1: { id: 1, name: "Dr. Sarah Johnson" },
    participant2: { id: 2, name: "Prof. Michael Chen" },
    lastMessage: "Let's discuss the curriculum changes in the next meeting.",
    lastMessageTime: "2025-01-15 10:30:00",
    messageCount: 15
  },
  {
    id: 2,
    participant1: { id: 1, name: "Dr. Sarah Johnson" },
    participant2: { id: 3, name: "Ms. Emily Rodriguez" },
    lastMessage: "The new textbooks have arrived.",
    lastMessageTime: "2025-01-15 09:15:00",
    messageCount: 8
  },
  {
    id: 3,
    participant1: { id: 2, name: "Prof. Michael Chen" },
    participant2: { id: 4, name: "Mr. David Kumar" },
    lastMessage: "Can you share the lab equipment inventory?",
    lastMessageTime: "2025-01-14 16:45:00",
    messageCount: 23
  }
];

const mockMessages: { [key: number]: Message[] } = {
  1: [
    {
      id: 1,
      senderId: 1,
      senderName: "Dr. Sarah Johnson",
      receiverId: 2,
      receiverName: "Prof. Michael Chen",
      message: "Hi Michael, have you reviewed the new curriculum proposal?",
      timestamp: "2025-01-15 09:00:00"
    },
    {
      id: 2,
      senderId: 2,
      senderName: "Prof. Michael Chen",
      receiverId: 1,
      receiverName: "Dr. Sarah Johnson",
      message: "Yes, I have. I think we should add more practical sessions.",
      timestamp: "2025-01-15 09:15:00"
    },
    {
      id: 3,
      senderId: 1,
      senderName: "Dr. Sarah Johnson",
      receiverId: 2,
      receiverName: "Prof. Michael Chen",
      message: "That's a great idea. I'll include it in the next revision.",
      timestamp: "2025-01-15 09:30:00"
    },
    {
      id: 4,
      senderId: 2,
      senderName: "Prof. Michael Chen",
      receiverId: 1,
      receiverName: "Dr. Sarah Johnson",
      message: "Let's discuss the curriculum changes in the next meeting.",
      timestamp: "2025-01-15 10:30:00"
    }
  ],
  2: [
    {
      id: 5,
      senderId: 3,
      senderName: "Ms. Emily Rodriguez",
      receiverId: 1,
      receiverName: "Dr. Sarah Johnson",
      message: "The new textbooks have arrived.",
      timestamp: "2025-01-15 09:15:00"
    }
  ],
  3: [
    {
      id: 6,
      senderId: 4,
      senderName: "Mr. David Kumar",
      receiverId: 2,
      receiverName: "Prof. Michael Chen",
      message: "Can you share the lab equipment inventory?",
      timestamp: "2025-01-14 16:45:00"
    }
  ]
};

export default function ChatHistory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);

  const filteredConversations = mockConversations.filter(conv =>
    conv.participant1.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.participant2.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.lastMessage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search conversations by participant or message..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-12"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Conversations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px] pr-4">
                <div className="space-y-3">
                  {filteredConversations.map((conv) => (
                    <div
                      key={conv.id}
                      onClick={() => setSelectedConversation(conv.id)}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors hover:bg-accent ${
                        selectedConversation === conv.id ? 'bg-accent border-primary' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex -space-x-2">
                          <Avatar className="h-8 w-8 border-2 border-background">
                            <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                              {getInitials(conv.participant1.name)}
                            </AvatarFallback>
                          </Avatar>
                          <Avatar className="h-8 w-8 border-2 border-background">
                            <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
                              {getInitials(conv.participant2.name)}
                            </AvatarFallback>
                          </Avatar>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate">
                            {conv.participant1.name} & {conv.participant2.name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {conv.lastMessage}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              {conv.messageCount} messages
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(conv.lastMessageTime).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2">
          {selectedConversation ? (
            <Card>
              <CardHeader>
                <CardTitle>
                  Conversation Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div className="space-y-4">
                    {mockMessages[selectedConversation]?.map((message) => (
                      <div key={message.id} className="flex gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                            {getInitials(message.senderName)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-semibold text-sm">{message.senderName}</p>
                            <Badge variant="outline" className="text-xs">
                              <Clock className="h-3 w-3 mr-1" />
                              {message.timestamp}
                            </Badge>
                          </div>
                          <div className="bg-muted rounded-lg p-3">
                            <p className="text-sm">{message.message}</p>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">
                            To: {message.receiverName}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          ) : (
            <Card className="h-full">
              <CardContent className="flex items-center justify-center h-[600px]">
                <div className="text-center">
                  <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Select a conversation to view messages</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {filteredConversations.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No conversations found matching your search.</p>
        </div>
      )}
    </div>
  );
}
