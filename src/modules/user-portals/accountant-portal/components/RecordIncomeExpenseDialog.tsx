import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useChartOfAccounts, useCreateTransaction } from '../hooks/useAccountingData';

const INCOME_CATEGORIES = [
  'Tuition Fees', 'Boarding Fees', 'Registration Fees', 'PTA Levy',
  'Development Levy', 'Exam Fees', 'Uniform/Books Sales', 'Transport Fees',
  'Lab Fees', 'Library Fees', 'Sports Fees', 'ICT Fees', 'Other Income',
];

const EXPENSE_CATEGORIES = [
  'Staff Salaries', 'PAYE Tax', 'Pension Contributions', 'NSITF', 'NHF',
  'Utilities (NEPA/PHCN)', 'Generator Fuel', 'Water', 'Internet/Phone',
  'Maintenance & Repairs', 'Teaching Materials', 'Exam Costs',
  'Office Supplies', 'Transport', 'Security', 'Cleaning',
  'Insurance', 'Professional Fees', 'Bank Charges', 'Other Expenses',
];

const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'cheque', label: 'Cheque' },
  { value: 'pos', label: 'POS Terminal' },
  { value: 'online', label: 'Online Payment' },
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RecordIncomeExpenseDialog({ open, onOpenChange }: Props) {
  const { data: accounts } = useChartOfAccounts();
  const createTxn = useCreateTransaction();

  const [type, setType] = useState<string>('income');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [accountId, setAccountId] = useState('');
  const [reference, setReference] = useState('');

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = () => {
    if (!category || !amount || !description) return;
    createTxn.mutate(
      {
        date, type, category, description,
        amount: parseFloat(amount),
        payment_method: paymentMethod,
        account_id: accountId || undefined,
        reference: reference || `TXN-${Date.now().toString(36).toUpperCase()}`,
      },
      { onSuccess: () => { onOpenChange(false); resetForm(); } }
    );
  };

  const resetForm = () => {
    setType('income'); setCategory(''); setDescription('');
    setAmount(''); setPaymentMethod('cash'); setAccountId(''); setReference('');
    setDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Record Income / Expense</DialogTitle>
          <DialogDescription>Add a new financial transaction with Nigerian school categories.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Type</Label>
              <Select value={type} onValueChange={v => { setType(v); setCategory(''); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Date</Label>
              <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
          </div>
          <div>
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Description</Label>
            <Input value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g. JSS 1A Term fees payment" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Amount (₦)</Label>
              <Input type="number" min={0} step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" />
            </div>
            <div>
              <Label>Payment Method</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map(m => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Ledger Account (optional)</Label>
              <Select value={accountId} onValueChange={setAccountId}>
                <SelectTrigger><SelectValue placeholder="Link to account" /></SelectTrigger>
                <SelectContent>
                  {(accounts || []).filter(a => a.is_active).map(a => (
                    <SelectItem key={a.id} value={a.id}>{a.code} — {a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Reference (optional)</Label>
              <Input value={reference} onChange={e => setReference(e.target.value)} placeholder="e.g. RCP/2025/001" />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!category || !amount || !description || createTxn.isPending}>
            {createTxn.isPending ? 'Saving...' : 'Record Transaction'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
