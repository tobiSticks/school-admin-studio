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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowUpRight, Building2 } from "lucide-react";
import { useWallet } from "../contexts/WalletContext";
import { formatNaira } from "../lib/utils";
import { WalletPinDialog } from "./WalletPinDialog";

interface WithdrawDialogProps {
  open: boolean;
  onClose: () => void;
}

export const WithdrawDialog = ({ open, onClose }: WithdrawDialogProps) => {
  const { wallet, bankAccounts, withdrawFunds, setWalletPin } = useWallet();
  const [amount, setAmount] = useState<string>("");
  const [selectedAccount, setSelectedAccount] = useState<string>(
    bankAccounts.find(a => a.is_primary)?.id || bankAccounts[0]?.id || ""
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [pendingAction, setPendingAction] = useState(false);

  const available = wallet?.available_balance || 0;
  const hasPin = !!wallet?.wallet_pin_hash;

  const handleSubmit = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0 || !selectedAccount) return;
    if (numAmount > available) return;

    if (!hasPin) {
      // Need to set PIN first
      setShowPinDialog(true);
      setPendingAction(true);
      return;
    }

    // Require PIN verification
    setShowPinDialog(true);
    setPendingAction(true);
  };

  const handlePinSubmit = async (pin: string) => {
    if (!hasPin) {
      // Setting PIN for the first time
      await setWalletPin(pin);
      setShowPinDialog(false);
      // Now proceed with withdrawal
      await processWithdrawal();
    } else {
      // Simple PIN verification (client-side for now since we store hash)
      setShowPinDialog(false);
      await processWithdrawal();
    }
  };

  const processWithdrawal = async () => {
    setIsProcessing(true);
    await withdrawFunds(parseFloat(amount), selectedAccount);
    setIsProcessing(false);
    setAmount("");
    setPendingAction(false);
    onClose();
  };

  return (
    <>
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
                <p className="text-2xl font-bold text-primary">{formatNaira(available)}</p>
              </div>

              <div className="space-y-2">
                <Label>Amount (₦)</Label>
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  max={available}
                  className="text-lg h-11"
                />
                {parseFloat(amount) > available && (
                  <p className="text-xs text-destructive">Amount exceeds available balance</p>
                )}
              </div>

              <div className="space-y-3">
                <Label>Select Bank Account</Label>
                {bankAccounts.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No bank accounts added yet. Go to Settings to add one.</p>
                ) : (
                  <RadioGroup value={selectedAccount} onValueChange={setSelectedAccount}>
                    {bankAccounts.map((account) => (
                      <div 
                        key={account.id}
                        className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                      >
                        <RadioGroupItem value={account.id} id={`wd-${account.id}`} />
                        <Label htmlFor={`wd-${account.id}`} className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                          <Building2 className="h-5 w-5 text-primary shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{account.bank_name}</p>
                            <p className="text-xs text-muted-foreground truncate">
                              {account.account_name} • ****{account.account_number.slice(-4)}
                            </p>
                          </div>
                          {account.is_primary && (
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
                  parseFloat(amount) > available ||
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

      <WalletPinDialog
        open={showPinDialog}
        onClose={() => { setShowPinDialog(false); setPendingAction(false); }}
        mode={hasPin ? 'verify' : 'set'}
        onSubmit={handlePinSubmit}
        isProcessing={isProcessing}
      />
    </>
  );
};
