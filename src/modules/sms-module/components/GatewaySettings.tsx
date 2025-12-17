import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Settings, Plus, Edit2, Trash2, CheckCircle2, XCircle, Wallet, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { SMSGateway } from '../types';

interface GatewaySettingsProps {
  gateways: SMSGateway[];
  onAdd: (gateway: Omit<SMSGateway, 'id'>) => void;
  onEdit: (gateway: SMSGateway) => void;
  onDelete: (id: string) => void;
  onSetDefault: (id: string) => void;
  onToggleActive: (id: string, isActive: boolean) => void;
}

export const GatewaySettings = ({ gateways, onAdd, onEdit, onDelete, onSetDefault, onToggleActive }: GatewaySettingsProps) => {
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingGateway, setEditingGateway] = useState<SMSGateway | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    provider: 'termii' as SMSGateway['provider'],
    apiKey: '',
    apiSecret: '',
    senderId: '',
    webhookUrl: '',
    isActive: true,
    isDefault: false,
    // MTN Nigeria specific fields
    mtnApiUrl: '',
    mtnAppId: '',
    mtnUsername: '',
    mtnPassword: '',
  });

  const providerLogos: Record<SMSGateway['provider'], string> = {
    termii: '🇳🇬',
    africas_talking: '🌍',
    twilio: '📱',
    infobip: '💬',
    mtn_nigeria: '🟡',
    custom: '⚙️',
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.senderId.trim()) {
      toast.error('Please fill in required fields');
      return;
    }

    if (editingGateway) {
      onEdit({
        ...editingGateway,
        ...formData,
      });
      toast.success('Gateway updated successfully');
    } else {
      onAdd(formData);
      toast.success('Gateway added successfully');
    }

    resetForm();
    setShowAddDialog(false);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      provider: 'termii',
      apiKey: '',
      apiSecret: '',
      senderId: '',
      webhookUrl: '',
      isActive: true,
      isDefault: false,
      mtnApiUrl: '',
      mtnAppId: '',
      mtnUsername: '',
      mtnPassword: '',
    });
    setEditingGateway(null);
  };

  const openEditDialog = (gateway: SMSGateway) => {
    setEditingGateway(gateway);
    setFormData({
      name: gateway.name,
      provider: gateway.provider,
      apiKey: gateway.apiKey || '',
      apiSecret: gateway.apiSecret || '',
      senderId: gateway.senderId,
      webhookUrl: gateway.webhookUrl || '',
      isActive: gateway.isActive,
      isDefault: gateway.isDefault,
      mtnApiUrl: (gateway as any).mtnApiUrl || '',
      mtnAppId: (gateway as any).mtnAppId || '',
      mtnUsername: (gateway as any).mtnUsername || '',
      mtnPassword: (gateway as any).mtnPassword || '',
    });
    setShowAddDialog(true);
  };

  return (
    <Card className="border-border/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            SMS Gateway Configuration
          </CardTitle>
          <CardDescription>Configure SMS providers and API settings</CardDescription>
        </div>
        <Dialog open={showAddDialog} onOpenChange={(open) => {
          setShowAddDialog(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Gateway
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingGateway ? 'Edit Gateway' : 'Add New Gateway'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              <div className="space-y-2">
                <Label>Gateway Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Primary SMS Gateway"
                />
              </div>
              <div className="space-y-2">
                <Label>Provider *</Label>
                <Select
                  value={formData.provider}
                  onValueChange={(v) => setFormData({ ...formData, provider: v as SMSGateway['provider'] })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mtn_nigeria">🟡 MTN Nigeria</SelectItem>
                    <SelectItem value="termii">🇳🇬 Termii (Nigeria)</SelectItem>
                    <SelectItem value="africas_talking">🌍 Africa's Talking</SelectItem>
                    <SelectItem value="twilio">📱 Twilio</SelectItem>
                    <SelectItem value="infobip">💬 Infobip</SelectItem>
                    <SelectItem value="custom">⚙️ Custom Provider</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Sender ID *</Label>
                <Input
                  value={formData.senderId}
                  onChange={(e) => setFormData({ ...formData, senderId: e.target.value })}
                  placeholder="e.g., SCHOOL"
                />
                <p className="text-xs text-muted-foreground">This will appear as the sender name on recipients' phones</p>
              </div>
              <div className="space-y-2">
                <Label>API Key</Label>
                <Input
                  type="password"
                  value={formData.apiKey}
                  onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                  placeholder="Enter API key"
                />
              </div>
              <div className="space-y-2">
                <Label>API Secret</Label>
                <Input
                  type="password"
                  value={formData.apiSecret}
                  onChange={(e) => setFormData({ ...formData, apiSecret: e.target.value })}
                  placeholder="Enter API secret"
                />
              </div>
              <div className="space-y-2">
                <Label>Webhook URL (Optional)</Label>
                <Input
                  value={formData.webhookUrl}
                  onChange={(e) => setFormData({ ...formData, webhookUrl: e.target.value })}
                  placeholder="https://your-domain.com/webhook/sms"
                />
                <p className="text-xs text-muted-foreground">For receiving delivery reports</p>
              </div>
              
              {/* MTN Nigeria Specific Fields */}
              {formData.provider === 'mtn_nigeria' && (
                <div className="space-y-4 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                  <div className="flex items-center gap-2 text-yellow-600 dark:text-yellow-400">
                    <span className="text-lg">🟡</span>
                    <span className="font-medium">MTN Nigeria API Configuration</span>
                  </div>
                  <div className="space-y-2">
                    <Label>MTN API URL *</Label>
                    <Input
                      value={formData.mtnApiUrl}
                      onChange={(e) => setFormData({ ...formData, mtnApiUrl: e.target.value })}
                      placeholder="https://api.mtn.com/sms/v1"
                    />
                    <p className="text-xs text-muted-foreground">MTN Nigeria SMS API endpoint</p>
                  </div>
                  <div className="space-y-2">
                    <Label>Application ID *</Label>
                    <Input
                      value={formData.mtnAppId}
                      onChange={(e) => setFormData({ ...formData, mtnAppId: e.target.value })}
                      placeholder="Enter your MTN Application ID"
                    />
                    <p className="text-xs text-muted-foreground">Your registered MTN developer application ID</p>
                  </div>
                  <div className="space-y-2">
                    <Label>API Username *</Label>
                    <Input
                      value={formData.mtnUsername}
                      onChange={(e) => setFormData({ ...formData, mtnUsername: e.target.value })}
                      placeholder="Enter MTN API username"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>API Password *</Label>
                    <Input
                      type="password"
                      value={formData.mtnPassword}
                      onChange={(e) => setFormData({ ...formData, mtnPassword: e.target.value })}
                      placeholder="Enter MTN API password"
                    />
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between py-2">
                <Label>Active</Label>
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
              </div>
              <Button onClick={handleSubmit} className="w-full">
                {editingGateway ? 'Update Gateway' : 'Add Gateway'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <div className="space-y-3">
            {gateways.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No gateways configured. Add a gateway to start sending SMS.
              </div>
            ) : (
              gateways.map((gateway) => (
                <div
                  key={gateway.id}
                  className={`p-4 rounded-lg border transition-colors ${
                    gateway.isDefault ? 'border-primary bg-primary/5' : 'border-border hover:bg-accent/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xl">{providerLogos[gateway.provider]}</span>
                        <h4 className="font-medium">{gateway.name}</h4>
                        {gateway.isDefault && (
                          <Badge className="bg-primary/10 text-primary border-primary/20">Default</Badge>
                        )}
                        {gateway.isActive ? (
                          <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Active
                          </Badge>
                        ) : (
                          <Badge className="bg-muted text-muted-foreground">
                            <XCircle className="h-3 w-3 mr-1" />
                            Inactive
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Globe className="h-3 w-3" />
                          {gateway.provider.replace('_', ' ')}
                        </span>
                        <span>Sender: {gateway.senderId}</span>
                        {gateway.balance !== undefined && (
                          <span className="flex items-center gap-1 text-emerald-500">
                            <Wallet className="h-3 w-3" />
                            {gateway.currency}{gateway.balance?.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={gateway.isActive}
                        onCheckedChange={(checked) => onToggleActive(gateway.id, checked)}
                      />
                      {!gateway.isDefault && (
                        <Button variant="outline" size="sm" onClick={() => onSetDefault(gateway.id)}>
                          Set Default
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => openEditDialog(gateway)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onDelete(gateway.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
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
