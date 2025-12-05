import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { usePaymentGateway } from '../contexts/PaymentGatewayContext';
import { PaymentMethod, PaymentProvider } from '../types';
import { CreditCard, Building2, Wallet, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PaymentFormProps {
  purpose?: string;
  defaultAmount?: number;
  onSuccess?: (reference: string, amount: number) => void;
  onCancel?: () => void;
}

export const PaymentForm: React.FC<PaymentFormProps> = ({
  purpose = 'Wallet Top-up',
  defaultAmount,
  onSuccess,
  onCancel
}) => {
  const { providers, settings, initiatePayment, calculateFee, formatCurrency, isProcessing } = usePaymentGateway();
  const { toast } = useToast();
  
  const [step, setStep] = useState<'form' | 'processing' | 'success' | 'error'>('form');
  const [amount, setAmount] = useState(defaultAmount?.toString() || '');
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [selectedProvider, setSelectedProvider] = useState<PaymentProvider>(settings.defaultProvider);
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [result, setResult] = useState<{ reference?: string; error?: string }>({});

  const activeProviders = providers.filter(p => p.isActive && p.supportedMethods.includes(method));
  const parsedAmount = parseFloat(amount) || 0;
  const fee = calculateFee(parsedAmount, selectedProvider);
  const total = parsedAmount + fee;

  const quickAmounts = [5000, 10000, 20000, 50000, 100000];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (parsedAmount < settings.minimumAmount) {
      toast({
        title: 'Invalid Amount',
        description: `Minimum payment amount is ${formatCurrency(settings.minimumAmount)}`,
        variant: 'destructive'
      });
      return;
    }
    
    if (!customerInfo.name || !customerInfo.email) {
      toast({
        title: 'Missing Information',
        description: 'Please provide your name and email',
        variant: 'destructive'
      });
      return;
    }
    
    setStep('processing');
    
    const response = await initiatePayment({
      amount: parsedAmount,
      method,
      provider: selectedProvider,
      description: purpose,
      customerName: customerInfo.name,
      customerEmail: customerInfo.email,
      customerPhone: customerInfo.phone
    });
    
    if (response.success && response.reference) {
      setResult({ reference: response.reference });
      setStep('success');
      onSuccess?.(response.reference, parsedAmount);
    } else {
      setResult({ error: response.error });
      setStep('error');
    }
  };

  if (step === 'processing') {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
          <h3 className="text-lg font-semibold mt-4">Processing Payment</h3>
          <p className="text-muted-foreground">Please wait while we process your payment...</p>
        </CardContent>
      </Card>
    );
  }

  if (step === 'success') {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
          <h3 className="text-xl font-semibold mt-4">Payment Successful!</h3>
          <p className="text-muted-foreground mt-2">
            Your payment of {formatCurrency(parsedAmount)} has been initiated.
          </p>
          <p className="text-sm font-mono text-muted-foreground mt-1">
            Reference: {result.reference}
          </p>
          <Button className="mt-6" onClick={() => setStep('form')}>
            Make Another Payment
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (step === 'error') {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <AlertCircle className="h-16 w-16 text-destructive mx-auto" />
          <h3 className="text-xl font-semibold mt-4">Payment Failed</h3>
          <p className="text-muted-foreground mt-2">{result.error || 'An error occurred processing your payment.'}</p>
          <div className="flex gap-3 justify-center mt-6">
            <Button variant="outline" onClick={onCancel}>Cancel</Button>
            <Button onClick={() => setStep('form')}>Try Again</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Make Payment</CardTitle>
        <CardDescription>{purpose}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount */}
          <div className="space-y-3">
            <Label>Amount (₦)</Label>
            <Input
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              min={settings.minimumAmount}
              max={settings.maximumAmount}
              required
            />
            <div className="flex flex-wrap gap-2">
              {quickAmounts.map(amt => (
                <Button
                  key={amt}
                  type="button"
                  variant={parseFloat(amount) === amt ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setAmount(amt.toString())}
                >
                  {formatCurrency(amt)}
                </Button>
              ))}
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-3">
            <Label>Payment Method</Label>
            <RadioGroup 
              value={method} 
              onValueChange={(v) => setMethod(v as PaymentMethod)}
              className="grid grid-cols-3 gap-3"
            >
              <div>
                <RadioGroupItem value="card" id="card" className="peer sr-only" />
                <Label
                  htmlFor="card"
                  className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer"
                >
                  <CreditCard className="h-6 w-6 mb-2" />
                  <span className="text-sm">Card</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="bank_transfer" id="bank" className="peer sr-only" />
                <Label
                  htmlFor="bank"
                  className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer"
                >
                  <Building2 className="h-6 w-6 mb-2" />
                  <span className="text-sm">Bank Transfer</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="wallet" id="wallet" className="peer sr-only" />
                <Label
                  htmlFor="wallet"
                  className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer"
                >
                  <Wallet className="h-6 w-6 mb-2" />
                  <span className="text-sm">Wallet</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Provider Selection */}
          {activeProviders.length > 1 && (
            <div className="space-y-2">
              <Label>Payment Provider</Label>
              <Select value={selectedProvider} onValueChange={(v) => setSelectedProvider(v as PaymentProvider)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {activeProviders.map(p => (
                    <SelectItem key={p.id} value={p.id}>
                      <div className="flex items-center gap-2">
                        <span>{p.logo}</span>
                        <span>{p.name}</span>
                        {p.isDefault && <span className="text-xs text-muted-foreground">(Default)</span>}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Customer Info */}
          <div className="space-y-3">
            <Label>Your Information</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                placeholder="Full Name"
                value={customerInfo.name}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                required
              />
              <Input
                type="email"
                placeholder="Email Address"
                value={customerInfo.email}
                onChange={(e) => setCustomerInfo(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <Input
              type="tel"
              placeholder="Phone Number (optional)"
              value={customerInfo.phone}
              onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
            />
          </div>

          {/* Summary */}
          {parsedAmount > 0 && (
            <div className="bg-muted/50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span>Amount</span>
                <span>{formatCurrency(parsedAmount)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Processing Fee</span>
                <span>{formatCurrency(fee)}</span>
              </div>
              <div className="flex justify-between font-semibold border-t pt-2">
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={isProcessing || parsedAmount <= 0} className="flex-1">
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                `Pay ${formatCurrency(total)}`
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
