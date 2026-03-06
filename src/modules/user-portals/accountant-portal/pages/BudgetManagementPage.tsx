import { useState } from 'react';
import { useBudgetItems } from '../hooks/useAccountingData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PieChart as PieChartIcon, Plus } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { CreateBudgetDialog } from '../components/CreateBudgetDialog';

const COLORS = ['hsl(var(--primary))', 'hsl(142 76% 36%)', 'hsl(var(--destructive))', 'hsl(45 93% 47%)', 'hsl(200 80% 50%)'];

export default function BudgetManagementPage() {
  const { data: budgets = [] } = useBudgetItems();
  const [showDialog, setShowDialog] = useState(false);

  const totalAllocated = budgets.reduce((s, b) => s + Number(b.allocated_amount), 0);
  const totalSpent = budgets.reduce((s, b) => s + Number(b.spent_amount), 0);

  const pieData = budgets.map(b => ({ name: b.department, value: Number(b.spent_amount) }));

  const statusColor = (status: string) => {
    switch (status) {
      case 'on_track': return 'default';
      case 'warning': return 'secondary';
      case 'over_budget': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight flex items-center gap-2.5">
            <div className="rounded-xl bg-primary/10 p-2 sm:p-2.5">
              <PieChartIcon className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            </div>
            Budget Management
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">Create and monitor budgets by department</p>
        </div>
        <Button onClick={() => setShowDialog(true)} className="shadow-[0_2px_8px_hsl(var(--primary)/0.25)]"><Plus className="mr-2 h-4 w-4" /> New Budget</Button>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-primary/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Allocated</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold">{formatCurrency(totalAllocated)}</p></CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-red-500/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Spent</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold text-red-500">{formatCurrency(totalSpent)}</p></CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-emerald-500/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Remaining</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold text-emerald-600">{formatCurrency(totalAllocated - totalSpent)}</p></CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Budget by Department</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Spending distribution</CardDescription>
          </CardHeader>
          <CardContent>
            {pieData.length === 0 ? (
              <p className="text-center text-muted-foreground py-12">No budgets created yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} innerRadius={40} dataKey="value" label={({ name }) => name} strokeWidth={2} stroke="hsl(var(--card))">
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ borderRadius: '0.75rem', border: '1px solid hsl(var(--border))' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
          <CardHeader>
            <CardTitle className="text-base sm:text-lg">Budget Utilization</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Progress by department</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {budgets.length === 0 && <p className="text-center text-muted-foreground py-8">No budget items to display.</p>}
            {budgets.map(budget => (
              <div key={budget.id} className="space-y-2 group">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-xs sm:text-sm">{budget.department}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-mono">{budget.percent_used}%</span>
                    <Badge variant={statusColor(budget.status) as any} className="text-[10px] sm:text-xs">{budget.status.replace('_', ' ')}</Badge>
                  </div>
                </div>
                <Progress value={Math.min(budget.percent_used, 100)} className="h-2 bg-muted/40" />
                <div className="flex justify-between text-[10px] sm:text-xs text-muted-foreground">
                  <span>Spent: {formatCurrency(Number(budget.spent_amount))}</span>
                  <span>Budget: {formatCurrency(Number(budget.allocated_amount))}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <CreateBudgetDialog open={showDialog} onOpenChange={setShowDialog} />
    </div>
  );
}
