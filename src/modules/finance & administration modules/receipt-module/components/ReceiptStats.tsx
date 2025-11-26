import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Receipt, TrendingUp, Calendar, XCircle } from 'lucide-react';
import { useReceipt } from '../contexts/ReceiptContext';
import { formatCurrency } from '../lib/utils';

export function ReceiptStats() {
  const { stats } = useReceipt();

  const statCards = [
    {
      title: 'Total Receipts',
      value: stats.totalReceipts.toLocaleString(),
      subtitle: formatCurrency(stats.totalAmountCollected),
      icon: Receipt,
      color: 'text-blue-600',
      bg: 'bg-blue-100',
    },
    {
      title: "Today's Collection",
      value: stats.todayReceipts.toLocaleString(),
      subtitle: formatCurrency(stats.todayAmount),
      icon: Calendar,
      color: 'text-green-600',
      bg: 'bg-green-100',
    },
    {
      title: 'Pending',
      value: stats.pendingReceipts.toLocaleString(),
      subtitle: 'Awaiting confirmation',
      icon: TrendingUp,
      color: 'text-yellow-600',
      bg: 'bg-yellow-100',
    },
    {
      title: 'Cancelled',
      value: stats.cancelledReceipts.toLocaleString(),
      subtitle: 'Voided receipts',
      icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-100',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <div className={`p-2 rounded-full ${stat.bg}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
