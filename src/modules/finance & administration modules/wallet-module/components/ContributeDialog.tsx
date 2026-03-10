import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { PiggyBank } from "lucide-react";
import { useWallet } from "../contexts/WalletContext";
import { formatNaira, calculateProgress } from "../lib/utils";
import { WalletSavingsGoal } from "../hooks/useWalletDB";

interface ContributeDialogProps {
  open: boolean;
  onClose: () => void;
  goal: WalletSavingsGoal | null;
}

export const ContributeDialog = ({ open, onClose, goal }: ContributeDialogProps) => {
  const { wallet, contributeToGoal } = useWallet();
  const [amount, setAmount] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  if (!goal) return null;

  const available = wallet?.available_balance || 0;
  const remaining = goal.target_amount - goal.current_amount;
  const progress = calculateProgress(goal.current_amount, goal.target_amount);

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
    await contributeToGoal(goal.id, numAmount);
    setIsProcessing(false);
    setAmount("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-4 pt-6 pb-2 sm:px-6">
          <DialogTitle className="flex items-center gap-2">
            <PiggyBank className="h-5 w-5 text-primary" />
            Add to Savings
          </DialogTitle>
          <DialogDescription className="truncate">
            Contribute to: {goal.name}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4 sm:px-6">
          <div className="space-y-4 pb-6">
            <div className="p-4 bg-muted/50 rounded-lg space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <div className="flex justify-between text-sm gap-2">
                <span className="truncate">Saved: <span className="font-semibold">{formatNaira(goal.current_amount)}</span></span>
                <span className="truncate">Target: <span className="font-semibold">{formatNaira(goal.target_amount)}</span></span>
              </div>
              <p className="text-center text-sm text-primary font-medium">
                {formatNaira(remaining)} remaining
              </p>
            </div>

            <div className="p-3 bg-primary/5 rounded-lg">
              <p className="text-sm text-muted-foreground">Available Balance</p>
              <p className="text-xl font-bold text-primary">{formatNaira(available)}</p>
            </div>

            <div className="space-y-2">
              <Label>Amount (₦)</Label>
              <Input
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                max={Math.min(available, remaining)}
                className="text-lg h-11"
              />
              {parseFloat(amount) > available && (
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
                    className="h-9 text-xs sm:text-sm"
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
                parseFloat(amount) > available ||
                parseFloat(amount) > remaining ||
                isProcessing
              }
              className="w-full h-11"
            >
              {isProcessing ? "Processing..." : `Add ${amount ? formatNaira(parseFloat(amount)) : ""}`}
            </Button>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
