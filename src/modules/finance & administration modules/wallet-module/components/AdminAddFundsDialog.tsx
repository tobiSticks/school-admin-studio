import { useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Wallet, AlertCircle, User } from 'lucide-react';
import { formatNaira } from '../lib/utils';
import { toast } from '@/hooks/use-toast';

interface AdminAddFundsDialogProps {
  open: boolean;
  onClose: () => void;
  wallet: any | null;
  onAddFunds: (walletId: string, userId: string, amount: number, reason: string) => void;
}

const fundingReasons = [
  'Scholarship credit',
  'Fee adjustment/discount',
  'Refund - Overpayment',
  'Cash deposit at office',
  'Competition prize',
  'Other',
];

export const AdminAddFundsDialog = ({ open, onClose, wallet, onAddFunds }: AdminAddFundsDialogProps) => {
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!wallet) return;
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast({ title: 'Invalid Amount', description: 'Enter a valid amount.', variant: 'destructive' });
      return;
    }
    const finalReason = reason === 'Other' ? customReason : reason;
    if (!finalReason.trim()) {
      toast({ title: 'Reason Required', description: 'Provide a reason.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    await onAddFunds(wallet.id, wallet.user_id, numAmount, finalReason);
    setAmount(''); setReason(''); setCustomReason('');
    setIsSubmitting(false);
    onClose();
  };

  const handleClose = () => { setAmount(''); setReason(''); setCustomReason(''); onClose(); };

  if (!wallet) return null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Wallet className="h-5 w-5 text-primary" /> Add Funds</DialogTitle>
          <DialogDescription>Manually add funds. This action is logged.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="p-3 bg-muted rounded-lg space-y-2">
            <div className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground" /><span className="font-medium">{wallet.profiles?.full_name || 'Parent'}</span></div>
            <p className="text-sm text-muted-foreground">Balance: <span className="font-medium text-foreground">{formatNaira(wallet.available_balance || 0)}</span></p>
          </div>
          <div className="space-y-2">
            <Label>Amount (₦)</Label>
            <Input type="number" placeholder="Enter amount" value={amount} onChange={e => setAmount(e.target.value)} min="0" step="100" />
          </div>
          <div className="space-y-2">
            <Label>Reason</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger><SelectValue placeholder="Select a reason" /></SelectTrigger>
              <SelectContent>{fundingReasons.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          {reason === 'Other' && (
            <div className="space-y-2">
              <Label>Specify Reason</Label>
              <Textarea placeholder="Enter reason..." value={customReason} onChange={e => setCustomReason(e.target.value)} rows={2} />
            </div>
          )}
          <div className="flex items-start gap-2 p-3 bg-amber-500/10 rounded-lg text-sm">
            <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
            <p className="text-amber-700 dark:text-amber-400">This action will be logged and cannot be reversed without a debit transaction.</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !amount || !reason}>{isSubmitting ? 'Processing...' : 'Add Funds'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
