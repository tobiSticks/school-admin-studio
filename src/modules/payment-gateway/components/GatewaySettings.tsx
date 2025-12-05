import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePaymentGateway } from '../contexts/PaymentGatewayContext';

export const GatewaySettings: React.FC = () => {
  const { settings, updateSettings, formatCurrency } = usePaymentGateway();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
          <CardDescription>Configure default payment gateway behavior</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Default Currency</Label>
              <Select 
                value={settings.defaultCurrency} 
                onValueChange={(v) => updateSettings({ defaultCurrency: v })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NGN">Nigerian Naira (₦)</SelectItem>
                  <SelectItem value="USD">US Dollar ($)</SelectItem>
                  <SelectItem value="GBP">British Pound (£)</SelectItem>
                  <SelectItem value="EUR">Euro (€)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Minimum Amount</Label>
              <Input
                type="number"
                value={settings.minimumAmount}
                onChange={(e) => updateSettings({ minimumAmount: parseFloat(e.target.value) || 0 })}
              />
              <p className="text-xs text-muted-foreground">
                {formatCurrency(settings.minimumAmount)}
              </p>
            </div>
            
            <div className="space-y-2">
              <Label>Maximum Amount</Label>
              <Input
                type="number"
                value={settings.maximumAmount}
                onChange={(e) => updateSettings({ maximumAmount: parseFloat(e.target.value) || 0 })}
              />
              <p className="text-xs text-muted-foreground">
                {formatCurrency(settings.maximumAmount)}
              </p>
            </div>
            
            <div className="space-y-2">
              <Label>Webhook URL</Label>
              <Input
                placeholder="https://your-domain.com/webhooks/payment"
                value={settings.webhookUrl}
                onChange={(e) => updateSettings({ webhookUrl: e.target.value })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Retry Settings</CardTitle>
          <CardDescription>Configure automatic retry for failed payments</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Auto Retry Failed Payments</Label>
              <p className="text-sm text-muted-foreground">
                Automatically retry failed transactions
              </p>
            </div>
            <Switch
              checked={settings.autoRetry}
              onCheckedChange={(checked) => updateSettings({ autoRetry: checked })}
            />
          </div>
          
          {settings.autoRetry && (
            <div className="space-y-2">
              <Label>Retry Attempts</Label>
              <Select 
                value={settings.retryAttempts.toString()} 
                onValueChange={(v) => updateSettings({ retryAttempts: parseInt(v) })}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 attempt</SelectItem>
                  <SelectItem value="2">2 attempts</SelectItem>
                  <SelectItem value="3">3 attempts</SelectItem>
                  <SelectItem value="5">5 attempts</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Configure payment notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Notify on Successful Payment</Label>
              <p className="text-sm text-muted-foreground">
                Send notification when payment is successful
              </p>
            </div>
            <Switch
              checked={settings.notifyOnSuccess}
              onCheckedChange={(checked) => updateSettings({ notifyOnSuccess: checked })}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <Label>Notify on Failed Payment</Label>
              <p className="text-sm text-muted-foreground">
                Send notification when payment fails
              </p>
            </div>
            <Switch
              checked={settings.notifyOnFailure}
              onCheckedChange={(checked) => updateSettings({ notifyOnFailure: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Options</CardTitle>
          <CardDescription>Additional payment configurations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <Label>Allow Partial Payments</Label>
              <p className="text-sm text-muted-foreground">
                Allow customers to pay less than the full amount
              </p>
            </div>
            <Switch
              checked={settings.allowPartialPayments}
              onCheckedChange={(checked) => updateSettings({ allowPartialPayments: checked })}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
