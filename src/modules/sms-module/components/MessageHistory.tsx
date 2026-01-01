import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { History, Search, Eye, Users, GraduationCap, UserCheck, RefreshCw, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { SMSMessage } from '../types';
import { format } from 'date-fns';

interface MessageHistoryProps {
  messages: SMSMessage[];
  onResend: (message: SMSMessage) => void;
}

export const MessageHistory = ({ messages, onResend }: MessageHistoryProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedMessage, setSelectedMessage] = useState<SMSMessage | null>(null);

  const filteredMessages = messages.filter((msg) => {
    const matchesSearch = msg.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.createdBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || msg.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: SMSMessage['status']) => {
    switch (status) {
      case 'sent':
        return <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20"><CheckCircle2 className="h-3 w-3 mr-1" />Sent</Badge>;
      case 'failed':
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20"><XCircle className="h-3 w-3 mr-1" />Failed</Badge>;
      case 'pending':
        return <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'partial':
        return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20"><RefreshCw className="h-3 w-3 mr-1" />Partial</Badge>;
      default:
        return null;
    }
  };

  const getRecipientIcon = (type: SMSMessage['recipientType']) => {
    switch (type) {
      case 'students':
        return <GraduationCap className="h-4 w-4 text-emerald-500" />;
      case 'parents':
        return <Users className="h-4 w-4 text-blue-500" />;
      case 'staff':
        return <UserCheck className="h-4 w-4 text-purple-500" />;
      case 'custom':
        return <Users className="h-4 w-4 text-amber-500" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  return (
    <Card className="border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5 text-primary" />
          Message History
        </CardTitle>
        <CardDescription>View and manage sent SMS messages</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="partial">Partial</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Message List */}
        <ScrollArea className="h-[400px]">
          <div className="space-y-3">
            {filteredMessages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No messages found
              </div>
            ) : (
              filteredMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-4 rounded-lg border border-border hover:bg-accent/30 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {getRecipientIcon(msg.recipientType)}
                        <span className="text-sm font-medium capitalize">{msg.recipientType}</span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-sm text-muted-foreground">{msg.recipientCount} recipients</span>
                        {getStatusBadge(msg.status)}
                      </div>
                      <p className="text-sm text-foreground line-clamp-2">{msg.message}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Sent: {format(new Date(msg.sentAt), 'MMM dd, yyyy HH:mm')}</span>
                        <span>By: {msg.createdBy}</span>
                        {msg.status === 'sent' && (
                          <span className="text-emerald-500">{msg.deliveredCount} delivered</span>
                        )}
                        {msg.failedCount > 0 && (
                          <span className="text-destructive">{msg.failedCount} failed</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setSelectedMessage(msg)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Message Details</DialogTitle>
                          </DialogHeader>
                          {selectedMessage && (
                            <div className="space-y-4">
                              <div className="flex items-center gap-2">
                                {getRecipientIcon(selectedMessage.recipientType)}
                                <span className="font-medium capitalize">{selectedMessage.recipientType}</span>
                                {getStatusBadge(selectedMessage.status)}
                              </div>
                              <div className="p-4 bg-accent/30 rounded-lg">
                                <p className="text-sm">{selectedMessage.message}</p>
                              </div>
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <p className="text-muted-foreground">Recipients</p>
                                  <p className="font-medium">{selectedMessage.recipientCount}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Delivered</p>
                                  <p className="font-medium text-emerald-500">{selectedMessage.deliveredCount}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Failed</p>
                                  <p className="font-medium text-destructive">{selectedMessage.failedCount}</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">Sent By</p>
                                  <p className="font-medium">{selectedMessage.createdBy}</p>
                                </div>
                              </div>
                              <Button onClick={() => onResend(selectedMessage)} className="w-full">
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Resend to Failed Recipients
                              </Button>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                      <Button variant="ghost" size="icon" onClick={() => onResend(msg)}>
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
