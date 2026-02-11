import { useAccountantPortal } from '../contexts/AccountantPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, DollarSign } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';

export default function PayrollOverviewPage() {
  const { payrollSummaries } = useAccountantPortal();

  const currentMonth = payrollSummaries.filter(p => p.month === 'January 2025');
  const totalGross = currentMonth.reduce((s, p) => s + p.grossSalary, 0);
  const totalNet = currentMonth.reduce((s, p) => s + p.netSalary, 0);
  const totalDeductions = currentMonth.reduce((s, p) => s + p.deductions, 0);
  const totalStaff = currentMonth.reduce((s, p) => s + p.totalStaff, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Users className="h-8 w-8 text-primary" />
          Payroll Overview
        </h1>
        <p className="text-muted-foreground mt-1">Salary summaries and payment tracking</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Staff</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{totalStaff}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Gross Salary</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{formatCurrency(totalGross)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Deductions</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-red-600">{formatCurrency(totalDeductions)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Net Salary</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold text-green-600">{formatCurrency(totalNet)}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payroll Summary</CardTitle>
          <CardDescription>All payroll records</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="text-center">Staff</TableHead>
                <TableHead className="text-right">Gross</TableHead>
                <TableHead className="text-right">Deductions</TableHead>
                <TableHead className="text-right">Net</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payrollSummaries.map(p => (
                <TableRow key={p.id}>
                  <TableCell>{p.month}</TableCell>
                  <TableCell className="font-medium">{p.department}</TableCell>
                  <TableCell className="text-center">{p.totalStaff}</TableCell>
                  <TableCell className="text-right">{formatCurrency(p.grossSalary)}</TableCell>
                  <TableCell className="text-right text-red-600">{formatCurrency(p.deductions)}</TableCell>
                  <TableCell className="text-right font-semibold text-green-600">{formatCurrency(p.netSalary)}</TableCell>
                  <TableCell>
                    <Badge variant={p.status === 'paid' ? 'default' : p.status === 'pending' ? 'secondary' : 'outline'}>
                      {p.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
