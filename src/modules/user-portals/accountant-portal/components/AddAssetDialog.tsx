import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateFixedAsset } from '../hooks/useAccountingData';

const ASSET_CATEGORIES = [
  'Vehicles', 'IT Equipment', 'Plant & Machinery', 'Furniture & Fittings',
  'Buildings', 'Land', 'Laboratory Equipment', 'Library Resources',
  'Musical Instruments', 'Sports Equipment', 'Kitchen Equipment',
];

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddAssetDialog({ open, onOpenChange }: Props) {
  const createAsset = useCreateFixedAsset();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [acquisitionDate, setAcquisitionDate] = useState(new Date().toISOString().split('T')[0]);
  const [cost, setCost] = useState('');
  const [depRate, setDepRate] = useState('10');
  const [depMethod, setDepMethod] = useState('straight_line');
  const [location, setLocation] = useState('');

  const handleSubmit = () => {
    if (!name || !category || !cost) return;
    const costNum = parseFloat(cost);
    createAsset.mutate(
      {
        name, category, acquisition_date: acquisitionDate,
        acquisition_cost: costNum, current_value: costNum,
        depreciation_rate: parseFloat(depRate) || 0,
        depreciation_method: depMethod, location,
      },
      { onSuccess: () => { onOpenChange(false); resetForm(); } }
    );
  };

  const resetForm = () => {
    setName(''); setCategory(''); setCost(''); setDepRate('10');
    setDepMethod('straight_line'); setLocation('');
    setAcquisitionDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Fixed Asset</DialogTitle>
          <DialogDescription>Register a school asset for tracking and depreciation.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div>
            <Label>Asset Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. School Bus (Toyota Coaster)" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {ASSET_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Acquisition Date</Label>
              <Input type="date" value={acquisitionDate} onChange={e => setAcquisitionDate(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Acquisition Cost (₦)</Label>
              <Input type="number" min={0} step="0.01" value={cost} onChange={e => setCost(e.target.value)} placeholder="0.00" />
            </div>
            <div>
              <Label>Location</Label>
              <Input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. ICT Lab" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Depreciation Rate (%)</Label>
              <Input type="number" min={0} max={100} value={depRate} onChange={e => setDepRate(e.target.value)} />
            </div>
            <div>
              <Label>Depreciation Method</Label>
              <Select value={depMethod} onValueChange={setDepMethod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="straight_line">Straight Line</SelectItem>
                  <SelectItem value="reducing_balance">Reducing Balance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={!name || !category || !cost || createAsset.isPending}>
            {createAsset.isPending ? 'Adding...' : 'Add Asset'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
