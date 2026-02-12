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
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight flex items-center gap-2.5">
            <div className="rounded-xl bg-primary/10 p-2 sm:p-2.5">
              <FileText className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            </div>
            Financial Reports
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">P&L, Balance Sheet, Cash Flow & Trial Balance</p>
        </div>
        <Button variant="outline" className="border-border/50"><Download className="mr-2 h-4 w-4" /> Export Reports</Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50 backdrop-blur-sm border border-border/30 p-1 flex-wrap">
          <TabsTrigger value="pnl" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Profit & Loss</TabsTrigger>
          <TabsTrigger value="balance" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Balance Sheet</TabsTrigger>
          <TabsTrigger value="cashflow" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Cash Flow</TabsTrigger>
          <TabsTrigger value="trial" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Trial Balance</TabsTrigger>
        </TabsList>

        <TabsContent value="pnl" className="space-y-4 mt-4">
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Profit & Loss Statement</CardTitle>
              <CardDescription className="text-xs sm:text-sm">For the period ending January 2025</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="font-semibold text-sm sm:text-base mb-2 text-emerald-600 uppercase tracking-wide">Revenue</h3>
                {revenueAccounts.map(a => (
                  <div key={a.id} className="flex justify-between py-2 border-b border-dashed border-border/40 text-sm hover:bg-muted/10 transition-colors px-1 rounded">
                    <span>{a.name}</span>
                    <span className="font-medium">{formatCurrency(a.balance)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2.5 font-bold text-emerald-600 text-sm sm:text-base">
                  <span>Total Revenue</span><span>{formatCurrency(totalRevenue)}</span>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-sm sm:text-base mb-2 text-red-500 uppercase tracking-wide">Expenses</h3>
                {expenseAccounts.map(a => (
                  <div key={a.id} className="flex justify-between py-2 border-b border-dashed border-border/40 text-sm hover:bg-muted/10 transition-colors px-1 rounded">
                    <span>{a.name}</span>
                    <span className="font-medium">{formatCurrency(a.balance)}</span>
                  </div>
                ))}
                <div className="flex justify-between py-2.5 font-bold text-red-500 text-sm sm:text-base">
                  <span>Total Expenses</span><span>{formatCurrency(totalExpenses)}</span>
                </div>
              </div>
              <div className="flex justify-between py-3 sm:py-4 text-lg sm:text-xl font-bold border-t-2 border-primary/20">
                <span>Net Income</span>
                <span className={totalRevenue - totalExpenses >= 0 ? 'text-emerald-600' : 'text-red-500'}>
                  {formatCurrency(totalRevenue - totalExpenses)}
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="balance" className="space-y-4 mt-4">
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Balance Sheet</CardTitle>
              <CardDescription className="text-xs sm:text-sm">As at January 2025</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {[
                { title: 'Assets', accounts: assetAccounts, total: totalAssets },
                { title: 'Liabilities', accounts: liabilityAccounts, total: totalLiabilities },
                { title: 'Equity', accounts: equityAccounts, total: totalEquity },
              ].map(section => (
                <div key={section.title}>
                  <h3 className="font-semibold text-sm sm:text-base mb-2 text-foreground uppercase tracking-wide">{section.title}</h3>
                  {section.accounts.map(a => (
                    <div key={a.id} className="flex justify-between py-2 border-b border-dashed border-border/40 text-sm hover:bg-muted/10 transition-colors px-1 rounded">
                      <span>{a.name}</span><span className="font-medium">{formatCurrency(a.balance)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between py-2.5 font-bold text-sm sm:text-base"><span>Total {section.title}</span><span>{formatCurrency(section.total)}</span></div>
                </div>
              ))}
              <div className="flex justify-between py-3 sm:py-4 text-lg sm:text-xl font-bold border-t-2 border-primary/20">
                <span>Liabilities + Equity</span><span>{formatCurrency(totalLiabilities + totalEquity)}</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cashflow" className="space-y-4 mt-4">
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Cash Flow Statement</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Monthly cash inflow vs outflow</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={(v) => `₦${(v / 1000000).toFixed(1)}M`} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: '0.75rem', border: '1px solid hsl(var(--border))', boxShadow: '0 4px 12px hsl(var(--foreground)/0.08)' }} />
                  <Line type="monotone" dataKey="inflow" stroke="hsl(142 76% 36%)" strokeWidth={2.5} dot={{ r: 4 }} name="Cash Inflow" />
                  <Line type="monotone" dataKey="outflow" stroke="hsl(var(--destructive))" strokeWidth={2.5} dot={{ r: 4 }} name="Cash Outflow" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trial" className="space-y-4 mt-4">
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Code</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Account</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Debit</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Credit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trialBalance.map(row => (
                      <TableRow key={row.accountCode} className="hover:bg-muted/20">
                        <TableCell className="font-mono text-xs sm:text-sm">{row.accountCode}</TableCell>
                        <TableCell className="text-sm">{row.accountName}</TableCell>
                        <TableCell className="text-right text-sm">{row.debit > 0 ? formatCurrency(row.debit) : '—'}</TableCell>
                        <TableCell className="text-right text-sm">{row.credit > 0 ? formatCurrency(row.credit) : '—'}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="font-bold bg-primary/5 border-t-2 border-primary/20">
                      <TableCell colSpan={2} className="text-sm">Total</TableCell>
                      <TableCell className="text-right text-sm">{formatCurrency(totalDebits)}</TableCell>
                      <TableCell className="text-right text-sm">{formatCurrency(totalCredits)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
