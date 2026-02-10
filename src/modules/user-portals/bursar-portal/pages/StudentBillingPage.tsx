import { useState } from 'react';
import { useBursarPortal } from '../contexts/BursarPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Plus, Search, Edit, Trash2, Users, Filter } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

export default function StudentBillingPage() {
  const { feeStructures, studentBillings } = useBursarPortal();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeView, setActiveView] = useState<'fees' | 'billings'>('billings');

  const filteredBillings = studentBillings.filter(b => {
    const matchesSearch = b.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || b.className.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusColors: Record<string, string> = {
    paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    partial: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    unpaid: 'bg-muted text-muted-foreground',
    overdue: 'bg-destructive/10 text-destructive',
  };

  const categoryColors: Record<string, string> = {
    tuition: 'bg-primary/10 text-primary',
    levy: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    fine: 'bg-destructive/10 text-destructive',
    miscellaneous: 'bg-muted text-muted-foreground',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Student Billing</h1>
          <p className="text-muted-foreground">Manage fee structures and student billing</p>
        </div>
        <div className="flex gap-2">
          <Button variant={activeView === 'billings' ? 'default' : 'outline'} size="sm" onClick={() => setActiveView('billings')}>
            <Users className="mr-2 h-4 w-4" /> Student Bills
          </Button>
          <Button variant={activeView === 'fees' ? 'default' : 'outline'} size="sm" onClick={() => setActiveView('fees')}>
            <Filter className="mr-2 h-4 w-4" /> Fee Structures
          </Button>
        </div>
      </div>

      {activeView === 'fees' ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Fee Structures</h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm"><Plus className="mr-2 h-4 w-4" /> Add Fee</Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create Fee Structure</DialogTitle>
                  <DialogDescription>Define a new fee for students</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label>Fee Name</Label>
                    <Input placeholder="e.g. School Fees - JSS" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Amount</Label>
                      <Input type="number" placeholder="0" />
                    </div>
                    <div className="grid gap-2">
                      <Label>Category</Label>
                      <Select>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tuition">Tuition</SelectItem>
                          <SelectItem value="levy">Levy</SelectItem>
                          <SelectItem value="fine">Fine</SelectItem>
                          <SelectItem value="miscellaneous">Miscellaneous</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label>Due Date</Label>
                      <Input type="date" />
                    </div>
                    <div className="grid gap-2">
                      <Label>Applies To</Label>
                      <Select>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Students</SelectItem>
                          <SelectItem value="class">By Class</SelectItem>
                          <SelectItem value="individual">Individual</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label>Description</Label>
                    <Input placeholder="Fee description" />
                  </div>
                  <Button className="w-full">Create Fee Structure</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {feeStructures.map(fee => (
              <Card key={fee.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{fee.name}</CardTitle>
                      <CardDescription className="mt-1">{fee.description}</CardDescription>
                    </div>
                    <Badge className={categoryColors[fee.category]}>{fee.category}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-2xl font-bold">{formatCurrency(fee.amount)}</div>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Due: </span>
                      <span className="font-medium">{new Date(fee.dueDate).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Applies: </span>
                      <span className="font-medium capitalize">{fee.appliesTo}</span>
                    </div>
                    {fee.allowInstallments && (
                      <div className="col-span-2">
                        <span className="text-muted-foreground">Installments: </span>
                        <span className="font-medium">Up to {fee.maxInstallments} payments</span>
                      </div>
                    )}
                  </div>
                  {fee.targetClasses && (
                    <div className="flex flex-wrap gap-1">
                      {fee.targetClasses.map(cls => (
                        <Badge key={cls} variant="outline" className="text-xs">{cls}</Badge>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2 pt-2">
                    <Button size="sm" variant="outline" className="flex-1"><Edit className="mr-1 h-3 w-3" /> Edit</Button>
                    <Button size="sm" variant="outline" className="text-destructive hover:text-destructive"><Trash2 className="h-3 w-3" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search students..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="partial">Partial</SelectItem>
                <SelectItem value="unpaid">Unpaid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-3 font-medium">Student</th>
                      <th className="text-left p-3 font-medium">Class</th>
                      <th className="text-left p-3 font-medium">Fee</th>
                      <th className="text-right p-3 font-medium">Total</th>
                      <th className="text-right p-3 font-medium">Paid</th>
                      <th className="text-right p-3 font-medium">Balance</th>
                      <th className="text-center p-3 font-medium">Status</th>
                      <th className="text-left p-3 font-medium">Due Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBillings.map(billing => (
                      <tr key={billing.id} className="border-b hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-medium">{billing.studentName}</td>
                        <td className="p-3 text-muted-foreground">{billing.className}</td>
                        <td className="p-3 text-muted-foreground">{billing.feeName}</td>
                        <td className="p-3 text-right font-medium">{formatCurrency(billing.totalAmount)}</td>
                        <td className="p-3 text-right font-medium text-emerald-600 dark:text-emerald-400">{formatCurrency(billing.amountPaid)}</td>
                        <td className="p-3 text-right font-medium text-destructive">{formatCurrency(billing.balance)}</td>
                        <td className="p-3 text-center">
                          <Badge className={statusColors[billing.status]}>{billing.status}</Badge>
                        </td>
                        <td className="p-3 text-muted-foreground">{new Date(billing.dueDate).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
