import { useAccountantPortal } from '../contexts/AccountantPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PieChart as PieChartIcon, Plus } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['hsl(var(--primary))', 'hsl(142 76% 36%)', 'hsl(var(--destructive))', 'hsl(45 93% 47%)', 'hsl(200 80% 50%)'];

export default function BudgetManagementPage() {
  const { budgets } = useAccountantPortal();

  const totalAllocated = budgets.reduce((s, b) => s + b.allocatedAmount, 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spentAmount, 0);

  const pieData = budgets.map(b => ({ name: b.department, value: b.spentAmount }));

  const statusColor = (status: string) => {
    switch (status) {
      case 'on_track': return 'default';
      case 'warning': return 'secondary';
      case 'over_budget': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <PieChartIcon className="h-8 w-8 text-primary" />
            Budget Management
          </h1>
          <p className="text-muted-foreground mt-1">Create and monitor budgets by department</p>
        </div>
        <Button><Plus className="mr-2 h-4 w-4" /> New Budget</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Allocated</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{formatCurrency(totalAllocated)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Spent</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-red-600">{formatCurrency(totalSpent)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Remaining</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-green-600">{formatCurrency(totalAllocated - totalSpent)}</p></CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Budget by Department</CardTitle>
            <CardDescription>Spending distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({ name }) => name}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Budget Utilization</CardTitle>
            <CardDescription>Progress by department</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {budgets.map(budget => (
              <div key={budget.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-sm">{budget.department}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{budget.percentUsed}%</span>
                    <Badge variant={statusColor(budget.status) as any}>{budget.status.replace('_', ' ')}</Badge>
                  </div>
                </div>
                <Progress value={Math.min(budget.percentUsed, 100)} className="h-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Spent: {formatCurrency(budget.spentAmount)}</span>
                  <span>Budget: {formatCurrency(budget.allocatedAmount)}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
