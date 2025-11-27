import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { PiggyBank } from "lucide-react";
import { useWallet } from "../contexts/WalletContext";
import { formatNaira, calculateProgress } from "../lib/utils";
import { SavingsGoal } from "../types";

interface ContributeDialogProps {
  open: boolean;
  onClose: () => void;
  goal: SavingsGoal | null;
}

export const ContributeDialog = ({ open, onClose, goal }: ContributeDialogProps) => {
  const { balance, contributToGoal } = useWallet();
  const [amount, setAmount] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  if (!goal) return null;

  const remaining = goal.targetAmount - goal.currentAmount;
  const progress = calculateProgress(goal.currentAmount, goal.targetAmount);

  const quickAmounts = [
    Math.min(5000, remaining),
    Math.min(10000, remaining),
    Math.min(25000, remaining),
    remaining,
  ].filter((v, i, arr) => arr.indexOf(v) === i && v > 0);

  const handleSubmit = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    contributToGoal(goal.id, numAmount);
    setIsProcessing(false);
    setAmount("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PiggyBank className="h-5 w-5 text-primary" />
            Add to Savings
          </DialogTitle>
          <DialogDescription>
            Contribute to: {goal.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="p-4 bg-muted/50 rounded-lg space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-sm">
              <span>Saved: <span className="font-semibold">{formatNaira(goal.currentAmount)}</span></span>
              <span>Target: <span className="font-semibold">{formatNaira(goal.targetAmount)}</span></span>
            </div>
            <p className="text-center text-sm text-primary font-medium">
              {formatNaira(remaining)} remaining
            </p>
          </div>

          <div className="p-3 bg-primary/5 rounded-lg">
            <p className="text-sm text-muted-foreground">Available Balance</p>
            <p className="text-xl font-bold text-primary">{formatNaira(balance.available)}</p>
          </div>

          <div className="space-y-2">
            <Label>Amount (₦)</Label>
            <Input
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              max={Math.min(balance.available, remaining)}
              className="text-lg"
            />
            {parseFloat(amount) > balance.available && (
              <p className="text-xs text-destructive">Amount exceeds available balance</p>
            )}
            {parseFloat(amount) > remaining && (
              <p className="text-xs text-destructive">Amount exceeds remaining goal amount</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Quick Select</Label>
            <div className="grid grid-cols-2 gap-2">
              {quickAmounts.map((value, index) => (
                <Button
                  key={index}
                  variant={amount === value.toString() ? "default" : "outline"}
                  size="sm"
                  onClick={() => setAmount(value.toString())}
                >
                  {index === quickAmounts.length - 1 && value === remaining 
                    ? `Complete (${formatNaira(value)})`
                    : formatNaira(value)
                  }
                </Button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={
              !amount || 
              parseFloat(amount) <= 0 || 
              parseFloat(amount) > balance.available ||
              parseFloat(amount) > remaining ||
              isProcessing
            }
            className="w-full"
          >
            {isProcessing ? "Processing..." : `Add ${amount ? formatNaira(parseFloat(amount)) : ""}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
