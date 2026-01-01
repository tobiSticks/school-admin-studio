import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { GraduationCap, AlertCircle } from "lucide-react";
import { useWallet } from "../contexts/WalletContext";
import { formatNaira } from "../lib/utils";

interface PayFeesDialogProps {
  open: boolean;
  onClose: () => void;
}

export const PayFeesDialog = ({ open, onClose }: PayFeesDialogProps) => {
  const { balance, children, payFees } = useWallet();
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  const child = children.find(c => c.id === selectedChild);

  const handleChildSelect = (childId: string) => {
    setSelectedChild(childId);
    const selected = children.find(c => c.id === childId);
    if (selected && selected.outstandingBalance > 0) {
      setAmount(selected.outstandingBalance.toString());
    } else if (selected) {
      setAmount(selected.termFee.toString());
    }
  };

  const handleSubmit = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0 || !selectedChild) return;

    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    await payFees(selectedChild, numAmount);
    setIsProcessing(false);
    setAmount("");
    setSelectedChild("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-4 pt-6 pb-2 sm:px-6">
          <DialogTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            Pay School Fees
          </DialogTitle>
          <DialogDescription>
            Pay school fees directly from your wallet balance.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4 sm:px-6">
          <div className="space-y-4 pb-6">
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Available Balance</p>
              <p className="text-2xl font-bold text-primary">{formatNaira(balance.available)}</p>
            </div>

            <div className="space-y-3">
              <Label>Select Child</Label>
              <RadioGroup value={selectedChild} onValueChange={handleChildSelect}>
                {children.map((c) => (
                  <div 
                    key={c.id}
                    className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                  >
                    <RadioGroupItem value={c.id} id={c.id} />
                    <Label htmlFor={c.id} className="cursor-pointer flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">{c.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{c.class} • {c.admissionNumber}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-medium">{formatNaira(c.termFee)}</p>
                          {c.outstandingBalance > 0 && (
                            <p className="text-xs text-destructive flex items-center gap-1 justify-end">
                              <AlertCircle className="h-3 w-3" />
                              {formatNaira(c.outstandingBalance)} due
                            </p>
                          )}
                          {c.outstandingBalance === 0 && (
                            <p className="text-xs text-green-600">Paid</p>
                          )}
                        </div>
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {child && (
              <>
                <div className="space-y-2">
                  <Label>Amount (₦)</Label>
                  <Input
                    type="number"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="text-lg h-11"
                  />
                  {parseFloat(amount) > balance.available && (
                    <p className="text-xs text-destructive">Amount exceeds available balance</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {child.outstandingBalance > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAmount(child.outstandingBalance.toString())}
                      className="flex-1 min-w-[140px] h-9 text-xs sm:text-sm"
                    >
                      Pay Outstanding ({formatNaira(child.outstandingBalance)})
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAmount(child.termFee.toString())}
                    className="flex-1 min-w-[140px] h-9 text-xs sm:text-sm"
                  >
                    Full Term ({formatNaira(child.termFee)})
                  </Button>
                </div>
              </>
            )}

            <Button
              onClick={handleSubmit}
              disabled={
                !amount || 
                parseFloat(amount) <= 0 || 
                parseFloat(amount) > balance.available ||
                !selectedChild ||
                isProcessing
              }
              className="w-full h-11"
            >
              {isProcessing ? "Processing Payment..." : `Pay ${amount ? formatNaira(parseFloat(amount)) : ""}`}
            </Button>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
