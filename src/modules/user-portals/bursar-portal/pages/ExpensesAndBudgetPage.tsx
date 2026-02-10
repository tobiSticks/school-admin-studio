import { useBursarPortal } from '../contexts/BursarPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '../lib/utils';
import {
  DollarSign, TrendingUp, TrendingDown, AlertCircle, Wallet,
  Users, FileText, CreditCard, ArrowRight
} from 'lucide-react';

interface ExpensesAndBudgetPageProps {
  onNavigate?: (tab: string) => void;
}

export default function ExpensesAndBudgetPage({ onNavigate }: ExpensesAndBudgetPageProps) {
  const { expenseRequests, budgetAllocations } = useBursarPortal();

  const pendingExpenses = expenseRequests.filter(e => e.status === 'pending');
  const totalPendingAmount = pendingExpenses.reduce((s, e) => s + e.amount, 0);
  const totalBudget = budgetAllocations.reduce((s, b) => s + b.allocated, 0);
  const totalSpent = budgetAllocations.reduce((s, b) => s + b.spent, 0);

  const priorityColors: Record<string, string> = {
    high: 'bg-destructive/10 text-destructive',
    medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    low: 'bg-muted text-muted-foreground',
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    rejected: 'bg-destructive/10 text-destructive',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Expenses & Budget</h1>
        <p className="text-muted-foreground">Manage expense requests and track budget allocation</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Budget</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalBudget)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{formatCurrency(totalSpent)}</div>
            <p className="text-xs text-muted-foreground mt-1">{((totalSpent / totalBudget) * 100).toFixed(1)}% utilized</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pending Requests</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{formatCurrency(totalPendingAmount)}</div>
            <p className="text-xs text-muted-foreground mt-1">{pendingExpenses.length} requests pending</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Expense Requests</CardTitle>
            <CardDescription>Department expense approval queue</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {expenseRequests.map(request => (
              <div key={request.id} className="p-4 border rounded-lg space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge className={priorityColors[request.priority]}>{request.priority}</Badge>
                      <Badge className={statusColors[request.status]}>{request.status}</Badge>
                    </div>
                    <h4 className="font-semibold text-sm">{request.description}</h4>
                    <p className="text-xs text-muted-foreground">{request.department} • {request.requestedBy}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatCurrency(request.amount)}</p>
                    <p className="text-xs text-muted-foreground">{new Date(request.date).toLocaleDateString()}</p>
                  </div>
                </div>
                {request.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="text-destructive hover:text-destructive">Reject</Button>
                    <Button size="sm">Approve</Button>
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Budget Allocation</CardTitle>
            <CardDescription>Department budget utilization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {budgetAllocations.map(ba => (
              <div key={ba.id} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{ba.department}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-xs">{formatCurrency(ba.spent)} / {formatCurrency(ba.allocated)}</span>
                    <Badge variant={ba.utilization > 80 ? 'destructive' : 'secondary'} className="text-xs">{ba.utilization.toFixed(0)}%</Badge>
                  </div>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className={`h-2 rounded-full transition-all ${ba.utilization > 80 ? 'bg-destructive' : 'bg-primary'}`} style={{ width: `${Math.min(ba.utilization, 100)}%` }} />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Remaining: {formatCurrency(ba.remaining)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
