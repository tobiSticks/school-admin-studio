import { useBursarPortal } from '../contexts/BursarPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, FileSpreadsheet, FileText, TrendingUp, TrendingDown, DollarSign, Users } from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { useState } from 'react';

export default function ReportsPage() {
  const { stats, financialSummary, feeCollections, budgetAllocations } = useBursarPortal();
  const [reportPeriod, setReportPeriod] = useState('current');

  const pieData = [
    { name: 'Collected', value: stats.totalRevenue - stats.outstandingFees, color: 'hsl(var(--primary))' },
    { name: 'Outstanding', value: stats.outstandingFees, color: 'hsl(var(--destructive))' },
    { name: 'Pending', value: stats.pendingPayments, color: 'hsl(var(--muted-foreground))' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">Revenue overview, outstanding payments, and financial analytics</p>
        </div>
        <div className="flex gap-2">
          <Select value={reportPeriod} onValueChange={setReportPeriod}>
            <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="current">Current Term</SelectItem>
              <SelectItem value="session">Full Session</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm"><FileSpreadsheet className="mr-2 h-4 w-4" /> Excel</Button>
          <Button variant="outline" size="sm"><FileText className="mr-2 h-4 w-4" /> PDF</Button>
          <Button variant="outline" size="sm"><Download className="mr-2 h-4 w-4" /> CSV</Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><TrendingUp className="h-3 w-3 text-emerald-600" /> +12% from last term</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalExpenses)}</div>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><TrendingDown className="h-3 w-3 text-destructive" /> +5% from last term</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.collectionRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">Of {stats.totalStudents} students</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(stats.totalRevenue - stats.totalExpenses)}</div>
            <p className="text-xs text-muted-foreground mt-1">Revenue − Expenses</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue vs Expenses</CardTitle>
            <CardDescription>Monthly comparison</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={financialSummary}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="month" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tickFormatter={v => `₦${(v / 1000000).toFixed(1)}M`} className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px' }} />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Revenue" />
                <Bar dataKey="expenses" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fee Collection Status</CardTitle>
            <CardDescription>Overall collection breakdown</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={4} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Collection by Class</CardTitle>
          <CardDescription>Fee collection performance per class</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium">Class</th>
                  <th className="text-right p-3 font-medium">Students</th>
                  <th className="text-right p-3 font-medium">Total Due</th>
                  <th className="text-right p-3 font-medium">Collected</th>
                  <th className="text-right p-3 font-medium">Pending</th>
                  <th className="text-center p-3 font-medium">Rate</th>
                </tr>
              </thead>
              <tbody>
                {feeCollections.map(fc => (
                  <tr key={fc.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium">{fc.className}</td>
                    <td className="p-3 text-right text-muted-foreground">{fc.totalStudents}</td>
                    <td className="p-3 text-right font-medium">{formatCurrency(fc.totalDue)}</td>
                    <td className="p-3 text-right font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(fc.collected)}</td>
                    <td className="p-3 text-right font-medium text-amber-600">{formatCurrency(fc.pending)}</td>
                    <td className="p-3 text-center">
                      <Badge className={fc.collectionRate >= 90 ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : fc.collectionRate >= 80 ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-destructive/10 text-destructive'}>
                        {fc.collectionRate.toFixed(1)}%
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Budget Utilization</CardTitle>
          <CardDescription>Department budget tracking</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {budgetAllocations.map(ba => (
              <div key={ba.id} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{ba.department}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-muted-foreground">{formatCurrency(ba.spent)} / {formatCurrency(ba.allocated)}</span>
                    <Badge variant={ba.utilization > 80 ? 'destructive' : 'secondary'}>{ba.utilization.toFixed(0)}%</Badge>
                  </div>
                </div>
                <div className="w-full bg-muted rounded-full h-2.5">
                  <div className={`h-2.5 rounded-full transition-all ${ba.utilization > 80 ? 'bg-destructive' : 'bg-primary'}`} style={{ width: `${Math.min(ba.utilization, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
