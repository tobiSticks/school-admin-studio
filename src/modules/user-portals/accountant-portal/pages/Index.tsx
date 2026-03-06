import { useState } from 'react';
import { useAccountingDashboardStats, useTransactions, useChartOfAccounts } from '../hooks/useAccountingData';
import { StatCard } from '../../shared/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calculator, TrendingUp, TrendingDown, AlertCircle, Landmark, PiggyBank, BarChart3, Wallet } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--destructive))', 'hsl(var(--muted-foreground))', 'hsl(142 76% 36%)'];

export default function AccountantPortalDashboard() {
  const stats = useAccountingDashboardStats();
  const { data: transactions = [] } = useTransactions();
  const { data: chartOfAccounts = [] } = useChartOfAccounts();

  const revenueVsExpense = [
    { name: 'Revenue', amount: stats.monthlyRevenue },
    { name: 'Expenses', amount: stats.monthlyExpenses },
    { name: 'Net Income', amount: stats.netIncome },
  ];

  const accountTypeData = ['asset', 'liability', 'equity', 'revenue', 'expense'].map(type => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    value: chartOfAccounts.filter(a => a.type === type).reduce((sum, a) => sum + Number(a.balance), 0),
  }));

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-accent/3 to-transparent rounded-2xl -z-10" />
        <div className="py-4 sm:py-6 px-1">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight flex items-center gap-2.5">
            <div className="rounded-xl bg-primary/10 p-2 sm:p-2.5">
              <Calculator className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            </div>
            Accounting Dashboard
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">Financial overview and analytics</p>
        </div>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard title="Today's Transactions" value={stats.todayTransactions} icon={Calculator} />
        <StatCard title="Monthly Revenue" value={formatCurrency(stats.monthlyRevenue)} icon={TrendingUp} />
        <StatCard title="Monthly Expenses" value={formatCurrency(stats.monthlyExpenses)} icon={TrendingDown} />
        <StatCard title="Net Income" value={formatCurrency(stats.netIncome)} icon={Wallet} />
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Assets" value={formatCurrency(stats.totalAssets)} icon={Landmark} />
        <StatCard title="Total Liabilities" value={formatCurrency(stats.totalLiabilities)} icon={AlertCircle} />
        <StatCard title="Budget Utilization" value={`${stats.budgetUtilization}%`} icon={BarChart3} />
        <StatCard title="Pending Reconciliation" value={stats.pendingReconciliation} icon={PiggyBank} />
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg font-semibold">Revenue vs Expenses</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Financial summary</CardDescription>
          </CardHeader>
          <CardContent className="pb-4">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueVsExpense}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `₦${(v / 1000000).toFixed(1)}M`} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: '0.75rem', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 12px hsl(var(--foreground)/0.08)' }} />
                <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-base sm:text-lg font-semibold">Account Distribution</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Balance by account type</CardDescription>
          </CardHeader>
          <CardContent className="pb-4">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={accountTypeData} cx="50%" cy="50%" outerRadius={90} innerRadius={45} dataKey="value" label={({ name }) => name} strokeWidth={2} stroke="hsl(var(--card))">
                  {accountTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: '0.75rem', border: '1px solid hsl(var(--border))' }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg font-semibold">Recent Transactions</CardTitle>
          <CardDescription className="text-xs sm:text-sm">Latest financial activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2.5 sm:space-y-3">
            {transactions.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No transactions recorded yet. Use the Income & Expense page to get started.</p>
            )}
            {transactions.slice(0, 5).map((txn) => (
              <div key={txn.id} className="group flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 border border-border/40 rounded-xl bg-background/50 hover:bg-muted/30 hover:border-primary/15 transition-all duration-300 gap-2 sm:gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <Badge variant={txn.type === 'income' ? 'default' : 'secondary'} className="text-[10px] sm:text-xs">{txn.type}</Badge>
                    <Badge variant="outline" className="text-[10px] sm:text-xs">{txn.status}</Badge>
                  </div>
                  <h4 className="font-semibold text-sm sm:text-base truncate">{txn.description}</h4>
                  <p className="text-[11px] sm:text-xs text-muted-foreground truncate">{txn.category} • {txn.payment_method} • Ref: {txn.reference}</p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <p className={`text-base sm:text-lg font-bold ${txn.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                    {txn.type === 'income' ? '+' : '-'}{formatCurrency(Number(txn.amount))}
                  </p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground">{txn.date}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
