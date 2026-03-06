import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2 } from 'lucide-react';
import { useChartOfAccounts, useCreateJournalEntry } from '../hooks/useAccountingData';
import { formatCurrency } from '@/lib/currency';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface JournalLine {
  account_id: string;
  debit: number;
  credit: number;
  memo: string;
}

export function CreateJournalEntryDialog({ open, onOpenChange }: Props) {
  const { data: accounts } = useChartOfAccounts();
  const createEntry = useCreateJournalEntry();

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [reference, setReference] = useState(`JE-${Date.now().toString(36).toUpperCase()}`);
  const [lines, setLines] = useState<JournalLine[]>([
    { account_id: '', debit: 0, credit: 0, memo: '' },
    { account_id: '', debit: 0, credit: 0, memo: '' },
  ]);

  const totalDebits = lines.reduce((s, l) => s + l.debit, 0);
  const totalCredits = lines.reduce((s, l) => s + l.credit, 0);
  const isBalanced = totalDebits === totalCredits && totalDebits > 0;

  const updateLine = (index: number, field: keyof JournalLine, value: any) => {
    const updated = [...lines];
    updated[index] = { ...updated[index], [field]: value };
    setLines(updated);
  };

  const addLine = () => setLines([...lines, { account_id: '', debit: 0, credit: 0, memo: '' }]);
  const removeLine = (i: number) => lines.length > 2 && setLines(lines.filter((_, idx) => idx !== i));

  const handleSubmit = () => {
    if (!isBalanced || !description) return;
    createEntry.mutate(
      { date, description, reference, lines: lines.filter(l => l.account_id) },
      { onSuccess: () => { onOpenChange(false); resetForm(); } }
    );
  };

  const resetForm = () => {
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setReference(`JE-${Date.now().toString(36).toUpperCase()}`);
    setLines([
      { account_id: '', debit: 0, credit: 0, memo: '' },
      { account_id: '', debit: 0, credit: 0, memo: '' },
    ]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Journal Entry</DialogTitle>
          <DialogDescription>Create a double-entry journal entry. Debits must equal credits.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <Label>Date</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div>
              <Label>Reference</Label>
              <Input value={reference} onChange={e => setReference(e.target.value)} />
            </div>
            <div className="sm:col-span-1">
              <Label>Description</Label>
              <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. School fees collection" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-[1fr_100px_100px_32px] gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Account</span>
              <span className="text-right">Debit (₦)</span>
              <span className="text-right">Credit (₦)</span>
              <span />
            </div>
            {lines.map((line, i) => (
              <div key={i} className="grid grid-cols-[1fr_100px_100px_32px] gap-2 items-center">
                <Select value={line.account_id} onValueChange={v => updateLine(i, 'account_id', v)}>
                  <SelectTrigger className="text-xs h-9"><SelectValue placeholder="Select account" /></SelectTrigger>
                  <SelectContent>
                    {(accounts || []).filter(a => a.is_active).map(a => (
                      <SelectItem key={a.id} value={a.id} className="text-xs">{a.code} — {a.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number" min={0} step="0.01" className="text-right text-xs h-9"
                  value={line.debit || ''} onChange={e => updateLine(i, 'debit', parseFloat(e.target.value) || 0)}
                />
                <Input
                  type="number" min={0} step="0.01" className="text-right text-xs h-9"
                  value={line.credit || ''} onChange={e => updateLine(i, 'credit', parseFloat(e.target.value) || 0)}
                />
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeLine(i)} disabled={lines.length <= 2}>
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={addLine} className="text-xs">
              <Plus className="mr-1 h-3 w-3" /> Add Line
            </Button>
          </div>

          <div className="flex justify-between items-center border-t pt-3">
            <div className="text-sm space-x-4">
              <span>Total Debits: <strong>{formatCurrency(totalDebits)}</strong></span>
              <span>Total Credits: <strong>{formatCurrency(totalCredits)}</strong></span>
            </div>
            <div className={`text-xs font-semibold ${isBalanced ? 'text-emerald-600' : 'text-red-500'}`}>
              {isBalanced ? '✓ Balanced' : '✗ Not balanced'}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!isBalanced || !description || createEntry.isPending}>
            {createEntry.isPending ? 'Creating...' : 'Create Entry'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
