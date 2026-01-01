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
import { ArrowUpRight, Building2 } from "lucide-react";
import { useWallet } from "../contexts/WalletContext";
import { formatNaira } from "../lib/utils";

interface WithdrawDialogProps {
  open: boolean;
  onClose: () => void;
}

export const WithdrawDialog = ({ open, onClose }: WithdrawDialogProps) => {
  const { balance, bankAccounts, withdrawFunds } = useWallet();
  const [amount, setAmount] = useState<string>("");
  const [selectedAccount, setSelectedAccount] = useState<string>(
    bankAccounts.find(a => a.isPrimary)?.id || bankAccounts[0]?.id || ""
  );
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0 || !selectedAccount) return;

    if (numAmount > balance.available) {
      return;
    }

    setIsProcessing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    await withdrawFunds(numAmount, selectedAccount);
    setIsProcessing(false);
    setAmount("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-4 pt-6 pb-2 sm:px-6">
          <DialogTitle className="flex items-center gap-2">
            <ArrowUpRight className="h-5 w-5 text-primary" />
            Withdraw Funds
          </DialogTitle>
          <DialogDescription>
            Transfer money from your wallet to your bank account.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 px-4 sm:px-6">
          <div className="space-y-4 pb-6">
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Available Balance</p>
              <p className="text-2xl font-bold text-primary">{formatNaira(balance.available)}</p>
            </div>

            <div className="space-y-2">
              <Label>Amount (₦)</Label>
              <Input
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                max={balance.available}
                className="text-lg h-11"
              />
              {parseFloat(amount) > balance.available && (
                <p className="text-xs text-destructive">Amount exceeds available balance</p>
              )}
            </div>

            <div className="space-y-3">
              <Label>Select Bank Account</Label>
              {bankAccounts.length === 0 ? (
                <p className="text-sm text-muted-foreground">No bank accounts added yet.</p>
              ) : (
                <RadioGroup value={selectedAccount} onValueChange={setSelectedAccount}>
                  {bankAccounts.map((account) => (
                    <div 
                      key={account.id}
                      className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <RadioGroupItem value={account.id} id={account.id} />
                      <Label htmlFor={account.id} className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                        <Building2 className="h-5 w-5 text-primary shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{account.bankName}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {account.accountName} • ****{account.accountNumber.slice(-4)}
                          </p>
                        </div>
                        {account.isPrimary && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded shrink-0">Primary</span>
                        )}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              )}
            </div>

            <Button
              onClick={handleSubmit}
              disabled={
                !amount || 
                parseFloat(amount) <= 0 || 
                parseFloat(amount) > balance.available ||
                !selectedAccount ||
                isProcessing
              }
              className="w-full h-11"
            >
              {isProcessing ? "Processing..." : `Withdraw ${amount ? formatNaira(parseFloat(amount)) : ""}`}
            </Button>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};
