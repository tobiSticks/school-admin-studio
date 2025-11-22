import { useState } from 'react';
import { useAccountantPortal } from '../contexts/AccountantPortalContext';
import { StatCard } from '../../shared/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Calculator, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

export default function AccountantPortalDashboard() {
  const { stats, transactions, payments, reconciliations } = useAccountantPortal();
  const [activeTab, setActiveTab] = useState('transactions');

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Calculator className="h-8 w-8 text-primary" />
            Accountant Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Financial records and transactions</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Today's Transactions" value={stats.todayTransactions} icon={Calculator} />
          <StatCard title="Pending Reconciliation" value={stats.pendingReconciliation} icon={AlertCircle} />
          <StatCard title="Monthly Revenue" value={formatCurrency(stats.monthlyRevenue)} icon={TrendingUp} />
          <StatCard title="Monthly Expenses" value={formatCurrency(stats.monthlyExpenses)} icon={TrendingDown} />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="reconciliation">Reconciliation</TabsTrigger>
          </TabsList>

          <TabsContent value="transactions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>All financial transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {transactions.map((txn) => (
                    <div key={txn.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={txn.type === 'income' ? 'default' : 'secondary'}>
                            {txn.type}
                          </Badge>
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
          </TabsContent>

          <TabsContent value="payments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Student Payments</CardTitle>
                <CardDescription>Fee payment records</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {payments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{payment.studentName}</h4>
                        <p className="text-sm text-muted-foreground">{payment.admissionNo} • {payment.class}</p>
                        <p className="text-xs text-muted-foreground mt-1">{payment.paymentType} • Receipt: {payment.receiptNo}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">{formatCurrency(payment.amount)}</p>
                        <p className="text-xs text-muted-foreground">{payment.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reconciliation" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Account Reconciliation</CardTitle>
                <CardDescription>Balance verification status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {reconciliations.map((rec) => (
                    <div key={rec.id} className="p-4 border rounded-lg space-y-3">
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold">{rec.accountName}</h4>
                        <Badge variant={rec.status === 'matched' ? 'default' : 'destructive'}>
                          {rec.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Expected</p>
                          <p className="font-semibold">{formatCurrency(rec.expectedBalance)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Actual</p>
                          <p className="font-semibold">{formatCurrency(rec.actualBalance)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Difference</p>
                          <p className={`font-semibold ${rec.difference === 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(Math.abs(rec.difference))}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">Last reconciled: {rec.lastReconciled}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
