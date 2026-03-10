import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Lock, ShieldCheck } from 'lucide-react';

interface WalletPinDialogProps {
  open: boolean;
  onClose: () => void;
  mode: 'set' | 'verify';
  onSubmit: (pin: string) => void;
  isProcessing?: boolean;
}

export const WalletPinDialog = ({ open, onClose, mode, onSubmit, isProcessing }: WalletPinDialogProps) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (mode === 'set') {
      if (step === 'enter') {
        if (pin.length !== 4) {
          setError('Please enter a 4-digit PIN');
          return;
        }
        setStep('confirm');
        setError('');
        return;
      }
      if (confirmPin !== pin) {
        setError('PINs do not match. Try again.');
        setConfirmPin('');
        return;
      }
      onSubmit(pin);
    } else {
      if (pin.length !== 4) {
        setError('Please enter your 4-digit PIN');
        return;
      }
      onSubmit(pin);
    }
  };

  const handleClose = () => {
    setPin('');
    setConfirmPin('');
    setStep('enter');
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {mode === 'set' ? <ShieldCheck className="h-5 w-5 text-primary" /> : <Lock className="h-5 w-5 text-primary" />}
            {mode === 'set' ? 'Set Wallet PIN' : 'Enter Wallet PIN'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'set'
              ? step === 'enter'
                ? 'Create a 4-digit PIN to secure your transactions.'
                : 'Re-enter your PIN to confirm.'
              : 'Enter your 4-digit PIN to authorize this transaction.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-4">
          <InputOTP
            maxLength={4}
            value={step === 'confirm' ? confirmPin : pin}
            onChange={(val) => {
              setError('');
              if (step === 'confirm') setConfirmPin(val);
              else setPin(val);
            }}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
            </InputOTPGroup>
          </InputOTP>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button onClick={handleSubmit} disabled={isProcessing} className="w-full">
            {isProcessing ? 'Processing...' : mode === 'set' && step === 'enter' ? 'Continue' : 'Confirm'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
