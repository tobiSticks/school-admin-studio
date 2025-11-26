import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { AlertTriangle } from 'lucide-react';
import { Receipt } from '../types';
import { useReceipt } from '../contexts/ReceiptContext';
import { formatCurrency } from '../lib/utils';
import { toast } from 'sonner';

interface CancelReceiptDialogProps {
  receipt: Receipt | null;
  open: boolean;
  onClose: () => void;
}

export function CancelReceiptDialog({ receipt, open, onClose }: CancelReceiptDialogProps) {
  const { cancelReceipt } = useReceipt();
  const [reason, setReason] = useState('');
  const [cancelledBy, setCancelledBy] = useState('');

  if (!receipt) return null;

  const handleCancel = () => {
    if (!reason.trim()) {
      toast.error('Please provide a reason for cancellation');
      return;
    }

    if (!cancelledBy.trim()) {
      toast.error('Please enter your name');
      return;
    }

    cancelReceipt(receipt.id, reason, cancelledBy);
    setReason('');
    setCancelledBy('');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Cancel Receipt
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
            <p className="text-sm text-red-800">
              You are about to cancel receipt <span className="font-bold">{receipt.receiptNumber}</span>
            </p>
            <div className="mt-2 text-sm text-red-700">
              <p><span className="font-medium">Student:</span> {receipt.studentName}</p>
              <p><span className="font-medium">Amount:</span> {formatCurrency(receipt.amountPaid)}</p>
            </div>
          </div>

          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Warning:</p>
            <ul className="list-disc list-inside mt-1">
              <li>This action cannot be undone</li>
              <li>The receipt will be marked as cancelled</li>
              <li>A new receipt may need to be issued if required</li>
            </ul>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cancelledBy">Your Name *</Label>
            <Input
              id="cancelledBy"
              value={cancelledBy}
              onChange={(e) => setCancelledBy(e.target.value)}
              placeholder="Enter your name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Cancellation *</Label>
            <Textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please provide a detailed reason for cancelling this receipt..."
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Keep Receipt
          </Button>
          <Button variant="destructive" onClick={handleCancel}>
            Cancel Receipt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
