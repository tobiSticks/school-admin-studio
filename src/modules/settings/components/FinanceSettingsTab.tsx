import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "../contexts/SettingsContext";
import { Wallet, Receipt, CreditCard, Percent } from "lucide-react";

export const FinanceSettingsTab = () => {
  const { settings, updateSettings } = useSettings();
  const { finance } = settings;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Currency & Payment
          </CardTitle>
          <CardDescription>Configure currency and payment settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select
                value={finance.currency}
                onValueChange={(value) => {
                  const symbols: Record<string, string> = { NGN: '₦', USD: '$', GBP: '£', EUR: '€' };
                  updateSettings('finance', { 
                    currency: value, 
                    currencySymbol: symbols[value] || '₦' 
                  });
                }}
              >
                <SelectTrigger id="currency">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NGN">Nigerian Naira (NGN)</SelectItem>
                  <SelectItem value="USD">US Dollar (USD)</SelectItem>
                  <SelectItem value="GBP">British Pound (GBP)</SelectItem>
                  <SelectItem value="EUR">Euro (EUR)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="gracePeriod">Payment Grace Period (days)</Label>
              <Input
                id="gracePeriod"
                type="number"
                min={0}
                value={finance.paymentGracePeriod}
                onChange={(e) => updateSettings('finance', { paymentGracePeriod: Number(e.target.value) })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Percent className="h-5 w-5" />
            Fee Policies
          </CardTitle>
          <CardDescription>Configure late fees and partial payments</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="lateFee">Late Fee Percentage (%)</Label>
              <Input
                id="lateFee"
                type="number"
                min={0}
                max={100}
                value={finance.lateFeePercentage}
                onChange={(e) => updateSettings('finance', { lateFeePercentage: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minPartial">Minimum Partial Payment ({finance.currencySymbol})</Label>
              <Input
                id="minPartial"
                type="number"
                min={0}
                value={finance.minimumPartialPayment}
                onChange={(e) => updateSettings('finance', { minimumPartialPayment: Number(e.target.value) })}
                disabled={!finance.partialPaymentAllowed}
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Allow Partial Payments</Label>
              <p className="text-sm text-muted-foreground">
                Enable students to pay fees in installments
              </p>
            </div>
            <Switch
              checked={finance.partialPaymentAllowed}
              onCheckedChange={(checked) => updateSettings('finance', { partialPaymentAllowed: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Document Prefixes
          </CardTitle>
          <CardDescription>Configure receipt and invoice numbering</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="receiptPrefix">Receipt Prefix</Label>
              <Input
                id="receiptPrefix"
                value={finance.receiptPrefix}
                onChange={(e) => updateSettings('finance', { receiptPrefix: e.target.value.toUpperCase() })}
                placeholder="RCP"
                maxLength={5}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoicePrefix">Invoice Prefix</Label>
              <Input
                id="invoicePrefix"
                value={finance.invoicePrefix}
                onChange={(e) => updateSettings('finance', { invoicePrefix: e.target.value.toUpperCase() })}
                placeholder="INV"
                maxLength={5}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Wallet Settings
          </CardTitle>
          <CardDescription>Configure parent wallet functionality</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Enable Wallet System</Label>
              <p className="text-sm text-muted-foreground">
                Allow parents to use wallet for payments
              </p>
            </div>
            <Switch
              checked={finance.walletEnabled}
              onCheckedChange={(checked) => updateSettings('finance', { walletEnabled: checked })}
            />
          </div>
          
          {finance.walletEnabled && (
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Auto-Deduct from Wallet</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically deduct fees from wallet balance
                </p>
              </div>
              <Switch
                checked={finance.autoDeductFromWallet}
                onCheckedChange={(checked) => updateSettings('finance', { autoDeductFromWallet: checked })}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
