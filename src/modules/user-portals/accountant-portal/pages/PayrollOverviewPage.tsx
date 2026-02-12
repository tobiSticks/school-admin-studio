import { useAccountantPortal } from '../contexts/AccountantPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';

export default function PayrollOverviewPage() {
  const { payrollSummaries } = useAccountantPortal();

  const currentMonth = payrollSummaries.filter(p => p.month === 'January 2025');
  const totalGross = currentMonth.reduce((s, p) => s + p.grossSalary, 0);
  const totalNet = currentMonth.reduce((s, p) => s + p.netSalary, 0);
  const totalDeductions = currentMonth.reduce((s, p) => s + p.deductions, 0);
  const totalStaff = currentMonth.reduce((s, p) => s + p.totalStaff, 0);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight flex items-center gap-2.5">
          <div className="rounded-xl bg-primary/10 p-2 sm:p-2.5">
            <Users className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
          </div>
          Payroll Overview
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">Salary summaries and payment tracking</p>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-primary/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Staff</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold">{totalStaff}</p></CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-primary/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Gross Salary</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold">{formatCurrency(totalGross)}</p></CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-red-500/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Deductions</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold text-red-500">{formatCurrency(totalDeductions)}</p></CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-emerald-500/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Net Salary</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold text-emerald-600">{formatCurrency(totalNet)}</p></CardContent>
        </Card>
      </div>

      <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Payroll Summary</CardTitle>
          <CardDescription className="text-xs sm:text-sm">All payroll records</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Month</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Department</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-center">Staff</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Gross</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right hidden sm:table-cell">Deductions</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Net</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payrollSummaries.map(p => (
                  <TableRow key={p.id} className="hover:bg-muted/20 transition-colors">
                    <TableCell className="text-xs sm:text-sm whitespace-nowrap">{p.month}</TableCell>
                    <TableCell className="font-medium text-sm">{p.department}</TableCell>
                    <TableCell className="text-center text-sm">{p.totalStaff}</TableCell>
                    <TableCell className="text-right text-sm">{formatCurrency(p.grossSalary)}</TableCell>
                    <TableCell className="text-right text-red-500 text-sm hidden sm:table-cell">{formatCurrency(p.deductions)}</TableCell>
                    <TableCell className="text-right font-semibold text-emerald-600 text-sm">{formatCurrency(p.netSalary)}</TableCell>
                    <TableCell>
                      <Badge variant={p.status === 'paid' ? 'default' : p.status === 'pending' ? 'secondary' : 'outline'} className="text-[10px] sm:text-xs">
                        {p.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
