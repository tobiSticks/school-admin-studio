import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateBudgetItem } from '../hooks/useAccountingData';

const DEPARTMENTS = [
  'Administration', 'Academics', 'ICT', 'Sports', 'Maintenance',
  'Library', 'Laboratory', 'Transport', 'Boarding', 'Health/Clinic',
];

const BUDGET_CATEGORIES = [
  'General Admin', 'Teaching Materials', 'Equipment', 'Repairs',
  'Technology', 'Furniture', 'Stationery', 'Events', 'Security',
  'Utilities', 'Staff Welfare', 'Student Welfare',
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateBudgetDialog({ open, onOpenChange }: Props) {
  const createBudget = useCreateBudgetItem();
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState('');
  const [session, setSession] = useState('2024/2025');
  const [term, setTerm] = useState('');
  const [amount, setAmount] = useState('');

  const handleSubmit = () => {
    if (!department || !category || !amount) return;
    createBudget.mutate(
      { department, category, academic_session: session, term, allocated_amount: parseFloat(amount) },
      { onSuccess: () => { onOpenChange(false); resetForm(); } }
    );
  };

  const resetForm = () => {
    setDepartment(''); setCategory(''); setAmount(''); setTerm('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Budget</DialogTitle>
          <DialogDescription>Allocate budget for a department by academic session.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div>
            <Label>Department</Label>
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
              <SelectContent>
                {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {BUDGET_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Academic Session</Label>
              <Select value={session} onValueChange={setSession}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="2024/2025">2024/2025</SelectItem>
                  <SelectItem value="2025/2026">2025/2026</SelectItem>
                  <SelectItem value="2023/2024">2023/2024</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Term (optional)</Label>
              <Select value={term} onValueChange={setTerm}>
                <SelectTrigger><SelectValue placeholder="All terms" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1st Term">1st Term</SelectItem>
                  <SelectItem value="2nd Term">2nd Term</SelectItem>
                  <SelectItem value="3rd Term">3rd Term</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Allocated Amount (₦)</Label>
            <Input type="number" min={0} step="0.01" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!department || !category || !amount || createBudget.isPending}>
            {createBudget.isPending ? 'Creating...' : 'Create Budget'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
