import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  CreditCard, 
  PiggyBank, 
  Undo2, 
  TrendingUp,
  Receipt,
  History,
  Download,
  Search,
  Filter,
} from "lucide-react";
import { useWallet } from "../contexts/WalletContext";
import { 
  formatNaira, 
  formatDateTime, 
  getTransactionStatusColor, 
} from "../lib/utils";
import { WalletTransaction } from "../hooks/useWalletDB";
import { generateReceipt } from "../lib/generateReceipt";
import { useActiveSchool } from "@/contexts/ActiveSchoolContext";
import { useTenantAuth } from "@/modules/tenant/contexts/TenantAuthContext";

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'deposit': return <ArrowDownLeft className="h-4 w-4" />;
    case 'withdrawal': return <ArrowUpRight className="h-4 w-4" />;
    case 'fee_payment': return <CreditCard className="h-4 w-4" />;
    case 'savings_contribution': return <PiggyBank className="h-4 w-4" />;
    case 'refund': return <Undo2 className="h-4 w-4" />;
    case 'interest': return <TrendingUp className="h-4 w-4" />;
    default: return <Receipt className="h-4 w-4" />;
  }
};

const TransactionItem = ({ transaction }: { transaction: WalletTransaction }) => {
  const { activeSchool } = useActiveSchool();
  const { user } = useTenantAuth();
  const isCredit = transaction.type === 'credit';
  
  const handleDownloadReceipt = () => {
    if (transaction.status !== 'completed') return;
    generateReceipt({
      schoolName: activeSchool?.school_name || 'School',
      parentName: user?.user_metadata?.full_name || user?.email || 'Parent',
      childName: (transaction.metadata as Record<string, string>)?.childName,
      amount: transaction.amount,
      reference: transaction.reference,
      date: formatDateTime(new Date(transaction.created_at)),
      category: transaction.category,
      description: transaction.description,
      balanceAfter: transaction.balance_after,
    });
  };

  return (
    <div className="flex items-center justify-between py-3 border-b last:border-0">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <div className={`p-2 rounded-full shrink-0 ${isCredit ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
          <span className={isCredit ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
            {getCategoryIcon(transaction.category)}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-sm truncate">{transaction.description}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{formatDateTime(new Date(transaction.created_at))}</span>
            <span>•</span>
            <span className="font-mono">{transaction.reference}</span>
          </div>
        </div>
      </div>
      <div className="text-right flex items-center gap-2 shrink-0">
        <div>
          <p className={`font-semibold ${isCredit ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {isCredit ? '+' : '-'}{formatNaira(transaction.amount)}
          </p>
          <Badge variant="secondary" className={`text-xs ${getTransactionStatusColor(transaction.status)}`}>
            {transaction.status}
          </Badge>
        </div>
        {transaction.status === 'completed' && (
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleDownloadReceipt} title="Download Receipt">
            <Download className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  );
};

export const TransactionList = () => {
  const { transactions } = useWallet();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const filtered = transactions.filter(t => {
    if (search && !t.description.toLowerCase().includes(search.toLowerCase()) && !t.reference.toLowerCase().includes(search.toLowerCase())) return false;
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
    if (typeFilter !== 'all' && t.type !== typeFilter) return false;
    return true;
  });

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium flex items-center gap-2">
          <History className="h-5 w-5 text-primary" />
          Transactions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search transactions..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <div className="flex gap-2">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-9 w-[130px]">
                <Filter className="h-3 w-3 mr-1" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="deposit">Deposits</SelectItem>
                <SelectItem value="withdrawal">Withdrawals</SelectItem>
                <SelectItem value="fee_payment">Fee Payments</SelectItem>
                <SelectItem value="savings_contribution">Savings</SelectItem>
                <SelectItem value="refund">Refunds</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-9 w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="credit">Credits</SelectItem>
                <SelectItem value="debit">Debits</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <ScrollArea className="h-[400px] pr-4">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Receipt className="h-12 w-12 text-muted-foreground/50 mb-2" />
              <p className="text-muted-foreground">No transactions found</p>
            </div>
          ) : (
            filtered.map(transaction => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};
