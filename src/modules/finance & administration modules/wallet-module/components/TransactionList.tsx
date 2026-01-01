import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  CreditCard, 
  PiggyBank, 
  Undo2, 
  TrendingUp,
  Receipt,
  History
} from "lucide-react";
import { useWallet } from "../contexts/WalletContext";
import { 
  formatNaira, 
  formatDateTime, 
  getTransactionStatusColor, 
  getTransactionCategoryLabel 
} from "../lib/utils";
import { Transaction } from "../types";

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'deposit':
      return <ArrowDownLeft className="h-4 w-4" />;
    case 'withdrawal':
      return <ArrowUpRight className="h-4 w-4" />;
    case 'fee_payment':
      return <CreditCard className="h-4 w-4" />;
    case 'savings_contribution':
      return <PiggyBank className="h-4 w-4" />;
    case 'refund':
      return <Undo2 className="h-4 w-4" />;
    case 'interest':
      return <TrendingUp className="h-4 w-4" />;
    default:
      return <Receipt className="h-4 w-4" />;
  }
};

const TransactionItem = ({ transaction }: { transaction: Transaction }) => {
  const isCredit = transaction.type === 'credit';
  
  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-full ${isCredit ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
          <span className={isCredit ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
            {getCategoryIcon(transaction.category)}
          </span>
        </div>
        <div>
          <p className="font-medium text-sm">{transaction.description}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{formatDateTime(transaction.createdAt)}</span>
            <span>•</span>
            <span>{transaction.reference}</span>
          </div>
        </div>
      </div>
      <div className="text-right">
        <p className={`font-semibold ${isCredit ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
          {isCredit ? '+' : '-'}{formatNaira(transaction.amount)}
        </p>
        <Badge variant="secondary" className={`text-xs ${getTransactionStatusColor(transaction.status)}`}>
          {transaction.status}
        </Badge>
      </div>
    </div>
  );
};

export const TransactionList = () => {
  const { transactions } = useWallet();

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium flex items-center gap-2">
          <History className="h-5 w-5 text-primary" />
          Recent Transactions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Receipt className="h-12 w-12 text-muted-foreground/50 mb-2" />
              <p className="text-muted-foreground">No transactions yet</p>
            </div>
          ) : (
            transactions.map(transaction => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
