import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { MessageSquareText, Send, History, FileText, Settings, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { SMSStats } from '../components/SMSStats';
import { ComposeMessage } from '../components/ComposeMessage';
import { MessageHistory } from '../components/MessageHistory';
import { TemplateManager } from '../components/TemplateManager';
import { GatewaySettings } from '../components/GatewaySettings';
import {
  mockSMSStats,
  mockGateways,
  mockTemplates,
  mockMessages,
  mockStudents,
  mockParents,
  mockStaff,
} from '../data/mockData';
import { SMSMessage, SMSTemplate, SMSGateway, SMSRecipient } from '../types';

const SMSModule = () => {
  const [stats] = useState(mockSMSStats);
  const [messages, setMessages] = useState<SMSMessage[]>(mockMessages);
  const [templates, setTemplates] = useState<SMSTemplate[]>(mockTemplates);
  const [gateways, setGateways] = useState<SMSGateway[]>(mockGateways);
  const [activeTab, setActiveTab] = useState('compose');

  const handleSendMessage = (message: string, recipientType: string, recipients: SMSRecipient[]) => {
    const activeGateway = gateways.find((g) => g.isDefault && g.isActive);
    if (!activeGateway) {
      toast.error('No active SMS gateway configured. Please configure a gateway first.');
      return;
    }

    const newMessage: SMSMessage = {
      id: Date.now().toString(),
      recipients: recipients.map((r) => r.id),
      recipientType: recipientType.replace('all_', '') as SMSMessage['recipientType'],
      recipientCount: recipients.length,
      message,
      status: 'pending',
      sentAt: new Date().toISOString(),
      createdBy: 'Admin User',
      deliveredCount: 0,
      failedCount: 0,
    };

    // Simulate sending
    setTimeout(() => {
      setMessages((prev) => {
        const updated = prev.map((m) =>
          m.id === newMessage.id
            ? { ...m, status: 'sent' as const, deliveredCount: m.recipientCount - 2, failedCount: 2 }
            : m
        );
        return updated;
      });
    }, 2000);

    setMessages((prev) => [newMessage, ...prev]);
    toast.success(`SMS queued for ${recipients.length} recipients`);
  };

  const handleResendMessage = (message: SMSMessage) => {
    toast.success(`Resending to ${message.failedCount} failed recipients`);
  };

  const handleAddTemplate = (template: Omit<SMSTemplate, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTemplate: SMSTemplate = {
      ...template,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setTemplates((prev) => [newTemplate, ...prev]);
  };

  const handleEditTemplate = (template: SMSTemplate) => {
    setTemplates((prev) => prev.map((t) => (t.id === template.id ? template : t)));
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
    toast.success('Template deleted');
  };

  const handleUseTemplate = (template: SMSTemplate) => {
    setActiveTab('compose');
    toast.info(`Template "${template.name}" selected`);
  };

  const handleAddGateway = (gateway: Omit<SMSGateway, 'id'>) => {
    const newGateway: SMSGateway = {
      ...gateway,
      id: Date.now().toString(),
    };
    setGateways((prev) => [newGateway, ...prev]);
  };

  const handleEditGateway = (gateway: SMSGateway) => {
    setGateways((prev) => prev.map((g) => (g.id === gateway.id ? gateway : g)));
  };

  const handleDeleteGateway = (id: string) => {
    setGateways((prev) => prev.filter((g) => g.id !== id));
    toast.success('Gateway removed');
  };

  const handleSetDefaultGateway = (id: string) => {
    setGateways((prev) =>
      prev.map((g) => ({
        ...g,
        isDefault: g.id === id,
      }))
    );
    toast.success('Default gateway updated');
  };

  const handleToggleGatewayActive = (id: string, isActive: boolean) => {
    setGateways((prev) => prev.map((g) => (g.id === id ? { ...g, isActive } : g)));
    toast.success(isActive ? 'Gateway activated' : 'Gateway deactivated');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-xl bg-primary/10">
          <MessageSquareText className="h-8 w-8 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">SMS Module</h1>
          <p className="text-muted-foreground">Send and manage SMS communications</p>
        </div>
      </div>

      {/* Stats */}
      <SMSStats stats={stats} />

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-4 w-full max-w-2xl">
          <TabsTrigger value="compose" className="flex items-center gap-2">
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Compose</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">History</span>
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Templates</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Gateway</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="compose">
          <ComposeMessage
            templates={templates}
            students={mockStudents}
            parents={mockParents}
            staff={mockStaff}
            onSend={handleSendMessage}
          />
        </TabsContent>

        <TabsContent value="history">
          <div className="space-y-4">
            <Button
              variant="ghost"
              onClick={() => setActiveTab('compose')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to SMS Dashboard
            </Button>
            <MessageHistory messages={messages} onResend={handleResendMessage} />
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <div className="space-y-4">
            <Button
              variant="ghost"
              onClick={() => setActiveTab('compose')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to SMS Dashboard
            </Button>
            <TemplateManager
              templates={templates}
              onAdd={handleAddTemplate}
              onEdit={handleEditTemplate}
              onDelete={handleDeleteTemplate}
              onUseTemplate={handleUseTemplate}
            />
          </div>
        </TabsContent>

        <TabsContent value="settings">
          <div className="space-y-4">
            <Button
              variant="ghost"
              onClick={() => setActiveTab('compose')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to SMS Dashboard
            </Button>
            <GatewaySettings
              gateways={gateways}
              onAdd={handleAddGateway}
              onEdit={handleEditGateway}
              onDelete={handleDeleteGateway}
              onSetDefault={handleSetDefaultGateway}
              onToggleActive={handleToggleGatewayActive}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SMSModule;
