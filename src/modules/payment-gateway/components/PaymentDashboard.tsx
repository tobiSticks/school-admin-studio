import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePaymentGateway } from '../contexts/PaymentGatewayContext';
import { 
  TrendingUp, 
  TrendingDown, 
  CreditCard, 
  CheckCircle2, 
  XCircle, 
  DollarSign,
  Percent,
  Activity
} from 'lucide-react';

export const PaymentDashboard: React.FC = () => {
  const { stats, formatCurrency, transactions } = usePaymentGateway();

  // Calculate trends (mock data for demo)
  const todayTransactions = transactions.filter(t => {
    const today = new Date();
    const txDate = new Date(t.createdAt);
    return txDate.toDateString() === today.toDateString();
  });

  const statCards = [
    {
      title: 'Total Volume',
      value: formatCurrency(stats.totalAmount),
      icon: DollarSign,
      trend: '+12.5%',
      trendUp: true,
      description: 'All-time transaction volume'
    },
    {
      title: 'Transactions',
      value: stats.totalTransactions.toString(),
      icon: CreditCard,
      trend: `${todayTransactions.length} today`,
      trendUp: true,
      description: 'Total transactions processed'
    },
    {
      title: 'Success Rate',
      value: `${stats.successRate.toFixed(1)}%`,
      icon: Percent,
      trend: stats.successRate >= 95 ? 'Excellent' : 'Good',
      trendUp: stats.successRate >= 90,
      description: 'Payment success rate'
    },
    {
      title: 'Successful',
      value: stats.successfulTransactions.toString(),
      icon: CheckCircle2,
      trend: formatCurrency(stats.totalAmount),
      trendUp: true,
      description: 'Completed payments'
    },
    {
      title: 'Failed',
      value: stats.failedTransactions.toString(),
      icon: XCircle,
      trend: `${((stats.failedTransactions / stats.totalTransactions) * 100).toFixed(1)}%`,
      trendUp: false,
      description: 'Failed transactions'
    },
    {
      title: 'Total Fees',
      value: formatCurrency(stats.totalFees),
      icon: Activity,
      trend: `${((stats.totalFees / stats.totalAmount) * 100).toFixed(2)}%`,
      trendUp: false,
      description: 'Processing fees paid'
    },
    {
      title: 'Average Transaction',
      value: formatCurrency(stats.averageAmount),
      icon: TrendingUp,
      trend: 'Per transaction',
      trendUp: true,
      description: 'Average payment amount'
    }
  ];

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="flex items-center text-xs text-muted-foreground mt-1">
              {stat.trendUp ? (
                <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
              ) : (
                <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
              )}
              <span>{stat.trend}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
