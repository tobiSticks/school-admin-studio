import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from 'lucide-react';
import { WalletTransaction } from '../hooks/useWalletDB';

interface BalanceTrendChartProps {
  transactions: WalletTransaction[];
  currentBalance: number;
}

export const BalanceTrendChart = ({ transactions, currentBalance }: BalanceTrendChartProps) => {
  // Build daily balance data from transactions (last 30 days)
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const recentTxns = transactions
    .filter(t => new Date(t.created_at) >= thirtyDaysAgo && t.status === 'completed')
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  // Build chart data: group by date, show balance_after
  const dateMap = new Map<string, number>();

  recentTxns.forEach(txn => {
    const dateKey = new Date(txn.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
    dateMap.set(dateKey, txn.balance_after);
  });

  // Always include today
  const todayKey = now.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
  dateMap.set(todayKey, currentBalance);

  const chartData = Array.from(dateMap.entries()).map(([date, balance]) => ({
    date,
    balance,
  }));

  if (chartData.length < 2) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Balance Trend (30 Days)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={150}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="walletGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
            <XAxis dataKey="date" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              formatter={(value: number) => [`₦${value.toLocaleString()}`, 'Balance']}
              contentStyle={{ fontSize: 12 }}
            />
            <Area
              type="monotone"
              dataKey="balance"
              stroke="hsl(var(--primary))"
              fill="url(#walletGradient)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};
