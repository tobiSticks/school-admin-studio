import { useAccountantPortal } from '../contexts/AccountantPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Download } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useState } from 'react';

export default function FinancialReportsPage() {
  const { trialBalance, stats, incomeExpenses, chartOfAccounts } = useAccountantPortal();
  const [activeTab, setActiveTab] = useState('pnl');

  const totalDebits = trialBalance.reduce((s, r) => s + r.debit, 0);
  const totalCredits = trialBalance.reduce((s, r) => s + r.credit, 0);

  const revenueAccounts = chartOfAccounts.filter(a => a.type === 'revenue');
  const expenseAccounts = chartOfAccounts.filter(a => a.type === 'expense');
  const assetAccounts = chartOfAccounts.filter(a => a.type === 'asset');
  const liabilityAccounts = chartOfAccounts.filter(a => a.type === 'liability');
  const equityAccounts = chartOfAccounts.filter(a => a.type === 'equity');

  const totalRevenue = revenueAccounts.reduce((s, a) => s + a.balance, 0);
  const totalExpenses = expenseAccounts.reduce((s, a) => s + a.balance, 0);
  const totalAssets = assetAccounts.reduce((s, a) => s + a.balance, 0);
  const totalLiabilities = liabilityAccounts.reduce((s, a) => s + a.balance, 0);
  const totalEquity = equityAccounts.reduce((s, a) => s + a.balance, 0);

  const cashFlowData = [
    { month: 'Sep', inflow: 6500000, outflow: 5800000 },
    { month: 'Oct', inflow: 7200000, outflow: 6100000 },
    { month: 'Nov', inflow: 6800000, outflow: 6500000 },
    { month: 'Dec', inflow: 7000000, outflow: 6900000 },
    { month: 'Jan', inflow: 7800000, outflow: 6800000 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FileText className="h-8 w-8 text-primary" />
            Financial Reports
          </h1>
          <p className="text-muted-foreground mt-1">P&L, Balance Sheet, Cash Flow & Trial Balance</p>
        </div>
        <Button variant="outline"><Download className="mr-2 h-4 w-4" /> Export Reports</Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="flex-wrap">
          <TabsTrigger value="pnl">Profit & Loss</TabsTrigger>
          <TabsTrigger value="balance">Balance Sheet</TabsTrigger>
          <TabsTrigger value="cashflow">Cash Flow</TabsTrigger>
          <TabsTrigger value="trial">Trial Balance</TabsTrigger>
        </TabsList>

        <TabsContent value="pnl" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Profit & Loss Statement</CardTitle>
              <CardDescription>For the period ending January 2025</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-2 text-green-700">Revenue</h3>
                {revenueAccounts.map(a => (
                  <div key={a.id} className="flex justify-between py-1 border-b border-dashed">
                    <span>{a.name}</span>
                    <span className="font-medium">{formatCurrency(a.balance)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 font-bold text-green-700">
                  <span>Total Revenue</span><span>{formatCurrency(totalRevenue)}</span>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2 text-red-700">Expenses</h3>
                {expenseAccounts.map(a => (
                  <div key={a.id} className="flex justify-between py-1 border-b border-dashed">
                    <span>{a.name}</span>
                    <span className="font-medium">{formatCurrency(a.balance)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 font-bold text-red-700">
                  <span>Total Expenses</span><span>{formatCurrency(totalExpenses)}</span>
                </div>
              </div>
              <div className="flex justify-between py-3 text-xl font-bold border-t-2">
                <span>Net Income</span>
                <span className={totalRevenue - totalExpenses >= 0 ? 'text-green-700' : 'text-red-700'}>
                  {formatCurrency(totalRevenue - totalExpenses)}
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="balance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Balance Sheet</CardTitle>
              <CardDescription>As at January 2025</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-2">Assets</h3>
                {assetAccounts.map(a => (
                  <div key={a.id} className="flex justify-between py-1 border-b border-dashed">
                    <span>{a.name}</span><span className="font-medium">{formatCurrency(a.balance)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 font-bold"><span>Total Assets</span><span>{formatCurrency(totalAssets)}</span></div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Liabilities</h3>
                {liabilityAccounts.map(a => (
                  <div key={a.id} className="flex justify-between py-1 border-b border-dashed">
                    <span>{a.name}</span><span className="font-medium">{formatCurrency(a.balance)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 font-bold"><span>Total Liabilities</span><span>{formatCurrency(totalLiabilities)}</span></div>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-2">Equity</h3>
                {equityAccounts.map(a => (
                  <div key={a.id} className="flex justify-between py-1 border-b border-dashed">
                    <span>{a.name}</span><span className="font-medium">{formatCurrency(a.balance)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 font-bold"><span>Total Equity</span><span>{formatCurrency(totalEquity)}</span></div>
              </div>
              <div className="flex justify-between py-3 text-xl font-bold border-t-2">
                <span>Liabilities + Equity</span><span>{formatCurrency(totalLiabilities + totalEquity)}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cashflow" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cash Flow Statement</CardTitle>
              <CardDescription>Monthly cash inflow vs outflow</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <LineChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(v) => `₦${(v / 1000000).toFixed(1)}M`} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Line type="monotone" dataKey="inflow" stroke="hsl(142 76% 36%)" strokeWidth={2} name="Cash Inflow" />
                  <Line type="monotone" dataKey="outflow" stroke="hsl(var(--destructive))" strokeWidth={2} name="Cash Outflow" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trial" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Account</TableHead>
                    <TableHead className="text-right">Debit</TableHead>
                    <TableHead className="text-right">Credit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trialBalance.map(row => (
                    <TableRow key={row.accountCode}>
                      <TableCell className="font-mono">{row.accountCode}</TableCell>
                      <TableCell>{row.accountName}</TableCell>
                      <TableCell className="text-right">{row.debit > 0 ? formatCurrency(row.debit) : '—'}</TableCell>
                      <TableCell className="text-right">{row.credit > 0 ? formatCurrency(row.credit) : '—'}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-bold bg-muted/50">
                    <TableCell colSpan={2}>Total</TableCell>
                    <TableCell className="text-right">{formatCurrency(totalDebits)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(totalCredits)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
