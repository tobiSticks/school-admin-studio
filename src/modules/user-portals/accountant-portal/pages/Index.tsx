import { useAccountantPortal } from '../contexts/AccountantPortalContext';
import { StatCard } from '../../shared/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calculator, TrendingUp, TrendingDown, AlertCircle, Landmark, PiggyBank, BarChart3, Wallet } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--destructive))', 'hsl(var(--muted-foreground))', 'hsl(142 76% 36%)'];

export default function AccountantPortalDashboard() {
  const { stats, transactions, chartOfAccounts } = useAccountantPortal();

  const revenueVsExpense = [
    { name: 'Revenue', amount: stats.monthlyRevenue },
    { name: 'Expenses', amount: stats.monthlyExpenses },
    { name: 'Net Income', amount: stats.netIncome },
  ];

  const accountTypeData = ['asset', 'liability', 'equity', 'revenue', 'expense'].map(type => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    value: chartOfAccounts.filter(a => a.type === type).reduce((sum, a) => sum + a.balance, 0),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Calculator className="h-8 w-8 text-primary" />
          Accounting Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">Financial overview and analytics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Today's Transactions" value={stats.todayTransactions} icon={Calculator} />
        <StatCard title="Monthly Revenue" value={formatCurrency(stats.monthlyRevenue)} icon={TrendingUp} />
        <StatCard title="Monthly Expenses" value={formatCurrency(stats.monthlyExpenses)} icon={TrendingDown} />
        <StatCard title="Net Income" value={formatCurrency(stats.netIncome)} icon={Wallet} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Assets" value={formatCurrency(stats.totalAssets)} icon={Landmark} />
        <StatCard title="Total Liabilities" value={formatCurrency(stats.totalLiabilities)} icon={AlertCircle} />
        <StatCard title="Budget Utilization" value={`${stats.budgetUtilization}%`} icon={BarChart3} />
        <StatCard title="Pending Reconciliation" value={stats.pendingReconciliation} icon={PiggyBank} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue vs Expenses</CardTitle>
            <CardDescription>Monthly financial summary</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueVsExpense}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(v) => `₦${(v / 1000000).toFixed(1)}M`} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account Distribution</CardTitle>
            <CardDescription>Balance by account type</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={accountTypeData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name }) => name}>
                  {accountTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>Latest financial activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {transactions.slice(0, 5).map((txn) => (
              <div key={txn.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant={txn.type === 'income' ? 'default' : 'secondary'}>{txn.type}</Badge>
                    <Badge variant="outline">{txn.status}</Badge>
                  </div>
                  <h4 className="font-semibold">{txn.description}</h4>
                  <p className="text-sm text-muted-foreground">{txn.category} • {txn.paymentMethod} • Ref: {txn.reference}</p>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-bold ${txn.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                  </p>
                  <p className="text-xs text-muted-foreground">{txn.date}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
