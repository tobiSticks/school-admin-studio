import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, Copy, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

/**
 * BankAccount Component
 * Displays school bank account information for fee payments
 * Allows copying account details to clipboard
 */
const BankAccount = () => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Mock bank account data - in production, this would come from an API
  const bankAccounts = [
    {
      id: "1",
      bankName: "First Bank of Nigeria",
      accountName: "Unity Secondary School",
      accountNumber: "3081234567",
      swiftCode: "FBNINGLA",
    },
    {
      id: "2",
      bankName: "Zenith Bank Plc",
      accountName: "Unity Secondary School",
      accountNumber: "2045678901",
      swiftCode: "ZEIBNGLA",
    },
  ];

  /**
   * Copies text to clipboard and shows confirmation
   * @param text - The text to copy
   * @param field - The field name being copied
   */
  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    toast.success(`${field} copied to clipboard`);

    // Reset copied state after 2 seconds
    setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in px-2 sm:px-0">
      <Card className="overflow-hidden border-2 border-border/50 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="bg-gradient-to-r from-secondary/10 via-secondary/5 to-secondary/10 p-4 sm:p-6 border-b">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="bg-secondary/20 p-3 sm:p-4 rounded-xl flex-shrink-0">
              <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-secondary" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground mb-1">School Bank Accounts</h3>
              <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                Make payments to any of the accounts below
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 p-4 sm:p-6">
          {bankAccounts.map((account) => (
            <Card
              key={account.id}
              className="p-4 sm:p-5 bg-gradient-to-br from-secondary/5 to-secondary/10 border-secondary/20"
            >
              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="text-xs sm:text-xs text-muted-foreground uppercase tracking-wide">
                    Bank Name
                  </label>
                  <p className="text-base sm:text-lg font-semibold text-foreground mt-1">
                    {account.bankName}
                  </p>
                </div>

                <div>
                  <label className="text-xs sm:text-xs text-muted-foreground uppercase tracking-wide">
                    Account Name
                  </label>
                  <p className="text-sm sm:text-base font-medium text-foreground mt-1">
                    {account.accountName}
                  </p>
                </div>

                <div className="flex items-center justify-between p-2 sm:p-3 bg-card rounded-lg border border-border">
                  <div className="min-w-0">
                    <label className="text-xs text-muted-foreground uppercase tracking-wide">
                      Account Number
                    </label>
                    <p className="text-lg sm:text-xl font-bold text-secondary mt-1 font-mono truncate">
                      {account.accountNumber}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(account.accountNumber, "Account Number")
                    }
                    className="flex-shrink-0"
                  >
                    {copiedField === "Account Number" ? (
                      <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
                    ) : (
                      <Copy className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </Button>
                </div>

                <div className="flex items-center justify-between p-2 sm:p-3 bg-card rounded-lg border border-border">
                  <div className="min-w-0">
                    <label className="text-xs text-muted-foreground uppercase tracking-wide">
                      SWIFT Code
                    </label>
                    <p className="text-sm sm:text-base font-medium text-foreground mt-1 font-mono">
                      {account.swiftCode}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(account.swiftCode, "SWIFT Code")}
                    className="flex-shrink-0"
                  >
                    {copiedField === "SWIFT Code" ? (
                      <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
                    ) : (
                      <Copy className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="p-3 sm:p-4 bg-warning/10 border border-warning/20 rounded-lg mx-4 sm:mx-6 mb-4 sm:mb-6">
          <p className="text-xs sm:text-sm text-foreground">
            <strong>Important:</strong> Please use your child's Student ID as payment reference.
            All payments are verified within 24 hours of receipt.
          </p>
        </div>
      </Card>
    </div>
  );
};

export default BankAccount;
