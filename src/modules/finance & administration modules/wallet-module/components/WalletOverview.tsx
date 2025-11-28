import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, Eye, EyeOff, TrendingUp, Lock, Clock, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { useState } from "react";
import { useWallet } from "../contexts/WalletContext";
import { formatNaira } from "../lib/utils";

interface WalletOverviewProps {
  onFundWallet: () => void;
  onWithdraw: () => void;
}

export const WalletOverview = ({ onFundWallet, onWithdraw }: WalletOverviewProps) => {
  const { balance } = useWallet();
  const [showBalance, setShowBalance] = useState(true);

  const displayAmount = (amount: number) => {
    return showBalance ? formatNaira(amount) : "****";
  };

  return (
    <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-background border-primary/20">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <Wallet className="h-5 w-5 text-primary" />
            Wallet Balance
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowBalance(!showBalance)}
            className="h-8 w-8"
          >
            {showBalance ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-3xl font-bold text-primary">
            {displayAmount(balance.available)}
          </p>
          <p className="text-sm text-muted-foreground">Available Balance</p>
        </div>

        <div className="grid grid-cols-3 gap-4 pt-2 border-t">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-full bg-green-100 dark:bg-green-900/30">
              <TrendingUp className="h-3 w-3 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-sm font-semibold">{displayAmount(balance.total)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-full bg-blue-100 dark:bg-blue-900/30">
              <Lock className="h-3 w-3 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Locked</p>
              <p className="text-sm font-semibold">{displayAmount(balance.locked)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
              <Clock className="h-3 w-3 text-yellow-600 dark:text-yellow-400" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="text-sm font-semibold">{displayAmount(balance.pending)}</p>
            </div>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button onClick={onFundWallet} className="flex-1 gap-2 h-10 sm:h-11">
            <ArrowDownLeft className="h-4 w-4" />
            <span className="hidden xs:inline">Fund Wallet</span>
            <span className="xs:hidden">Fund</span>
          </Button>
          <Button onClick={onWithdraw} variant="outline" className="flex-1 gap-2 h-10 sm:h-11">
            <ArrowUpRight className="h-4 w-4" />
            <span className="hidden xs:inline">Withdraw</span>
            <span className="xs:hidden">Withdraw</span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
