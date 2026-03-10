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
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { GraduationCap, AlertCircle } from "lucide-react";
import { useWallet } from "../contexts/WalletContext";
import { formatNaira } from "../lib/utils";
import { InstallmentSelector, getPayableAmount } from "./InstallmentSelector";
import { WalletPinDialog } from "./WalletPinDialog";

interface PayFeesDialogProps {
  open: boolean;
  onClose: () => void;
}

// Mock children data - in production this would come from enrolled_students linked to parent
const mockChildren = [
  { id: 'c1', name: 'Adaeze Okonkwo', class: 'JSS 2A', admissionNumber: 'STU-2023-001', termFee: 185000, outstandingBalance: 35000 },
  { id: 'c2', name: 'Chinedu Okonkwo', class: 'SS 1B', admissionNumber: 'STU-2021-045', termFee: 225000, outstandingBalance: 0 },
  { id: 'c3', name: 'Ngozi Okonkwo', class: 'Primary 4', admissionNumber: 'STU-2024-112', termFee: 125000, outstandingBalance: 125000 },
];

export const PayFeesDialog = ({ open, onClose }: PayFeesDialogProps) => {
  const { wallet, payFees, setWalletPin } = useWallet();
  const [selectedChild, setSelectedChild] = useState<string>("");
  const [installmentPlan, setInstallmentPlan] = useState<string>("full");
  const [customAmount, setCustomAmount] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPinDialog, setShowPinDialog] = useState(false);

  const available = wallet?.available_balance || 0;
  const hasPin = !!wallet?.wallet_pin_hash;
  const child = mockChildren.find(c => c.id === selectedChild);
  const feeAmount = child ? (child.outstandingBalance > 0 ? child.outstandingBalance : child.termFee) : 0;
  const payableAmount = getPayableAmount(feeAmount, installmentPlan, customAmount);

  const handleSubmit = async () => {
    if (!child || payableAmount <= 0) return;
    if (payableAmount > available) return;

    if (!hasPin) {
      setShowPinDialog(true);
      return;
    }

    setShowPinDialog(true);
  };

  const handlePinSubmit = async (pin: string) => {
    if (!hasPin) {
      await setWalletPin(pin);
    }
    setShowPinDialog(false);
    await processPayment();
  };

  const processPayment = async () => {
    if (!child) return;
    setIsProcessing(true);
    await payFees(child.name, child.class, payableAmount);
    setIsProcessing(false);
    setSelectedChild("");
    setInstallmentPlan("full");
    setCustomAmount("");
    onClose();
  };

  return (
    <>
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
                <p className="text-2xl font-bold text-primary">{formatNaira(available)}</p>
              </div>

              <div className="space-y-3">
                <Label>Select Child</Label>
                <RadioGroup value={selectedChild} onValueChange={setSelectedChild}>
                  {mockChildren.map((c) => (
                    <div 
                      key={c.id}
                      className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-muted/50 transition-colors"
                    >
                      <RadioGroupItem value={c.id} id={`pay-${c.id}`} />
                      <Label htmlFor={`pay-${c.id}`} className="cursor-pointer flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className="font-medium truncate">{c.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{c.class} • {c.admissionNumber}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-medium">{formatNaira(c.termFee)}</p>
                            {c.outstandingBalance > 0 ? (
                              <p className="text-xs text-destructive flex items-center gap-1 justify-end">
                                <AlertCircle className="h-3 w-3" />
                                {formatNaira(c.outstandingBalance)} due
                              </p>
                            ) : (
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
                <InstallmentSelector
                  totalAmount={feeAmount}
                  selectedPlan={installmentPlan}
                  customAmount={customAmount}
                  onPlanChange={setInstallmentPlan}
                  onCustomAmountChange={setCustomAmount}
                />
              )}

              {payableAmount > available && child && (
                <p className="text-xs text-destructive">Amount exceeds available balance</p>
              )}

              <Button
                onClick={handleSubmit}
                disabled={
                  payableAmount <= 0 ||
                  payableAmount > available ||
                  !selectedChild ||
                  isProcessing
                }
                className="w-full h-11"
              >
                {isProcessing ? "Processing Payment..." : `Pay ${payableAmount > 0 ? formatNaira(payableAmount) : ""}`}
              </Button>
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <WalletPinDialog
        open={showPinDialog}
        onClose={() => setShowPinDialog(false)}
        mode={hasPin ? 'verify' : 'set'}
        onSubmit={handlePinSubmit}
        isProcessing={isProcessing}
      />
    </>
  );
};
