import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { usePaymentGateway } from '../contexts/PaymentGatewayContext';
import { PaymentProviderConfig } from '../types';
import { Settings, Star, Check, CreditCard, Building2, Wallet, Shield } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const methodLabels = {
  card: { icon: <CreditCard className="h-3 w-3" />, label: 'Card' },
  bank_transfer: { icon: <Building2 className="h-3 w-3" />, label: 'Bank' },
  ussd: { icon: <Shield className="h-3 w-3" />, label: 'USSD' },
  wallet: { icon: <Wallet className="h-3 w-3" />, label: 'Wallet' },
  cash: { icon: <Wallet className="h-3 w-3" />, label: 'Cash' }
};

export const ProviderSettings: React.FC = () => {
  const { providers, updateProvider, setDefaultProvider, toggleProvider } = usePaymentGateway();
  const { toast } = useToast();
  
  const [selectedProvider, setSelectedProvider] = useState<PaymentProviderConfig | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [configForm, setConfigForm] = useState({
    publicKey: '',
    secretKey: '',
    webhookSecret: '',
    testMode: true
  });

  const handleConfigure = (provider: PaymentProviderConfig) => {
    setSelectedProvider(provider);
    setConfigForm({
      publicKey: provider.publicKey || '',
      secretKey: provider.secretKey || '',
      webhookSecret: provider.webhookSecret || '',
      testMode: provider.testMode
    });
    setShowConfig(true);
  };

  const handleSaveConfig = () => {
    if (!selectedProvider) return;
    
    updateProvider(selectedProvider.id, {
      publicKey: configForm.publicKey,
      secretKey: configForm.secretKey,
      webhookSecret: configForm.webhookSecret,
      testMode: configForm.testMode
    });
    
    toast({
      title: 'Configuration Saved',
      description: `${selectedProvider.name} settings have been updated.`
    });
    
    setShowConfig(false);
  };

  const handleSetDefault = (providerId: string) => {
    setDefaultProvider(providerId as any);
    toast({
      title: 'Default Provider Updated',
      description: `${providers.find(p => p.id === providerId)?.name} is now the default payment provider.`
    });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Payment Providers</CardTitle>
          <CardDescription>
            Configure and manage your payment gateway providers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {providers.map(provider => (
              <div 
                key={provider.id}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="text-3xl">{provider.logo}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{provider.name}</h4>
                      {provider.isDefault && (
                        <Badge variant="secondary" className="gap-1">
                          <Star className="h-3 w-3" />
                          Default
                        </Badge>
                      )}
                      {provider.testMode && provider.isActive && (
                        <Badge variant="outline">Test Mode</Badge>
                      )}
                    </div>
                    <div className="flex gap-2 mt-1">
                      {provider.supportedMethods.map(method => (
                        <Badge key={method} variant="outline" className="text-xs gap-1">
                          {methodLabels[method]?.icon}
                          {methodLabels[method]?.label}
                        </Badge>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Fees: {provider.fees.percentage}% + ₦{provider.fees.fixed}
                      {provider.fees.cap && ` (capped at ₦${provider.fees.cap})`}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`active-${provider.id}`} className="text-sm">
                      Active
                    </Label>
                    <Switch
                      id={`active-${provider.id}`}
                      checked={provider.isActive}
                      onCheckedChange={() => toggleProvider(provider.id)}
                    />
                  </div>
                  
                  {!provider.isDefault && provider.isActive && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleSetDefault(provider.id)}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Set Default
                    </Button>
                  )}
                  
                  {provider.id !== 'manual' && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleConfigure(provider)}
                    >
                      <Settings className="h-4 w-4 mr-1" />
                      Configure
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Configuration Dialog */}
      <Dialog open={showConfig} onOpenChange={setShowConfig}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configure {selectedProvider?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Public Key</Label>
              <Input
                type="password"
                placeholder="pk_test_..."
                value={configForm.publicKey}
                onChange={(e) => setConfigForm(prev => ({ ...prev, publicKey: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Secret Key</Label>
              <Input
                type="password"
                placeholder="sk_test_..."
                value={configForm.secretKey}
                onChange={(e) => setConfigForm(prev => ({ ...prev, secretKey: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Webhook Secret</Label>
              <Input
                type="password"
                placeholder="whsec_..."
                value={configForm.webhookSecret}
                onChange={(e) => setConfigForm(prev => ({ ...prev, webhookSecret: e.target.value }))}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label>Test Mode</Label>
                <p className="text-sm text-muted-foreground">Use test/sandbox environment</p>
              </div>
              <Switch
                checked={configForm.testMode}
                onCheckedChange={(checked) => setConfigForm(prev => ({ ...prev, testMode: checked }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfig(false)}>Cancel</Button>
            <Button onClick={handleSaveConfig}>Save Configuration</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
