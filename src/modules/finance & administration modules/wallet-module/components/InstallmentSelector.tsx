import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { formatNaira } from '../lib/utils';

interface InstallmentSelectorProps {
  totalAmount: number;
  selectedPlan: string;
  customAmount: string;
  onPlanChange: (plan: string) => void;
  onCustomAmountChange: (amount: string) => void;
}

const plans = [
  { id: 'full', label: 'Full Payment', splits: [1] },
  { id: '2-split', label: '2 Installments', splits: [0.6, 0.4] },
  { id: '3-split', label: '3 Installments', splits: [0.4, 0.3, 0.3] },
  { id: 'custom', label: 'Custom Amount', splits: [] },
];

export const InstallmentSelector = ({
  totalAmount,
  selectedPlan,
  customAmount,
  onPlanChange,
  onCustomAmountChange,
}: InstallmentSelectorProps) => {
  const getPayableAmount = () => {
    if (selectedPlan === 'custom') return parseFloat(customAmount) || 0;
    const plan = plans.find(p => p.id === selectedPlan);
    if (!plan || plan.splits.length === 0) return totalAmount;
    return Math.ceil(totalAmount * plan.splits[0]);
  };

  return (
    <div className="space-y-3">
      <Label>Payment Plan</Label>
      <div className="grid grid-cols-2 gap-2">
        {plans.map(plan => (
          <Button
            key={plan.id}
            variant={selectedPlan === plan.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => onPlanChange(plan.id)}
            className="h-auto py-2 flex flex-col text-xs"
          >
            <span className="font-medium">{plan.label}</span>
            {plan.id !== 'custom' && plan.splits.length > 0 && (
              <span className="text-[10px] opacity-75">
                {plan.splits.map(s => `${Math.round(s * 100)}%`).join(' / ')}
              </span>
            )}
          </Button>
        ))}
      </div>

      {selectedPlan === 'custom' && (
        <div className="space-y-2">
          <Label>Enter Amount (₦)</Label>
          <Input
            type="number"
            value={customAmount}
            onChange={e => onCustomAmountChange(e.target.value)}
            placeholder="Enter custom amount"
            max={totalAmount}
            className="h-11"
          />
        </div>
      )}

      {selectedPlan !== 'custom' && selectedPlan !== 'full' && (
        <div className="p-3 bg-muted/50 rounded-lg text-xs space-y-1">
          {plans.find(p => p.id === selectedPlan)?.splits.map((split, i) => (
            <div key={i} className="flex justify-between">
              <span className="text-muted-foreground">
                {i === 0 ? 'Pay now' : `Installment ${i + 1}`}
              </span>
              <span className="font-medium">{formatNaira(Math.ceil(totalAmount * split))}</span>
            </div>
          ))}
        </div>
      )}

      <div className="p-2 bg-primary/5 rounded text-sm text-center">
        <span className="text-muted-foreground">Amount to pay now: </span>
        <span className="font-bold text-primary">{formatNaira(getPayableAmount())}</span>
      </div>
    </div>
  );
};

export function getPayableAmount(totalAmount: number, plan: string, customAmount: string): number {
  if (plan === 'custom') return parseFloat(customAmount) || 0;
  if (plan === 'full') return totalAmount;
  const planObj = plans.find(p => p.id === plan);
  if (!planObj || planObj.splits.length === 0) return totalAmount;
  return Math.ceil(totalAmount * planObj.splits[0]);
}
