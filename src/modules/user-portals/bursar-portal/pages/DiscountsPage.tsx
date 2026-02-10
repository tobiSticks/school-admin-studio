import { useState } from 'react';
import { useBursarPortal } from '../contexts/BursarPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Search, Plus, CheckCircle, XCircle, Clock, GraduationCap, Award, Users, Percent } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

export default function DiscountsPage() {
  const { discounts } = useBursarPortal();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = discounts.filter(d => {
    const matchesSearch = d.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || d.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || d.status === statusFilter;
    const matchesType = typeFilter === 'all' || d.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const statusIcons: Record<string, React.ReactNode> = {
    pending: <Clock className="h-3.5 w-3.5" />,
    approved: <CheckCircle className="h-3.5 w-3.5" />,
    rejected: <XCircle className="h-3.5 w-3.5" />,
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
    approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    rejected: 'bg-destructive/10 text-destructive',
  };

  const typeIcons: Record<string, React.ReactNode> = {
    scholarship: <GraduationCap className="h-4 w-4" />,
    waiver: <Award className="h-4 w-4" />,
    staff_discount: <Users className="h-4 w-4" />,
    sibling_discount: <Users className="h-4 w-4" />,
  };

  const pendingCount = discounts.filter(d => d.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Discounts & Scholarships</h1>
          <p className="text-muted-foreground">Apply waivers, scholarships, and discounts with approval workflow</p>
        </div>
        <div className="flex items-center gap-3">
          {pendingCount > 0 && (
            <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
              {pendingCount} pending approval
            </Badge>
          )}
          <Dialog>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Request Discount</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Request Discount / Scholarship</DialogTitle>
                <DialogDescription>Submit a discount request for approval</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Student</Label>
                  <Input placeholder="Search student" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Type</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="scholarship">Scholarship</SelectItem>
                        <SelectItem value="waiver">Waiver</SelectItem>
                        <SelectItem value="staff_discount">Staff Discount</SelectItem>
                        <SelectItem value="sibling_discount">Sibling Discount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Discount (%)</Label>
                    <Input type="number" placeholder="e.g. 10" max={100} />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Applied To</Label>
                  <Select>
                    <SelectTrigger><SelectValue placeholder="Select fee" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Fees</SelectItem>
                      <SelectItem value="tuition">School Fees</SelectItem>
                      <SelectItem value="levy">Development Levy</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Description / Reason</Label>
                  <Input placeholder="Reason for discount request" />
                </div>
                <Button className="w-full">Submit Request</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search discounts..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="scholarship">Scholarship</SelectItem>
            <SelectItem value="waiver">Waiver</SelectItem>
            <SelectItem value="staff_discount">Staff Discount</SelectItem>
            <SelectItem value="sibling_discount">Sibling Discount</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map(discount => (
          <Card key={discount.id} className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-primary/10">{typeIcons[discount.type]}</div>
                  <div>
                    <CardTitle className="text-base">{discount.studentName}</CardTitle>
                    <CardDescription>{discount.className}</CardDescription>
                  </div>
                </div>
                <Badge className={`${statusColors[discount.status]} inline-flex items-center gap-1`}>
                  {statusIcons[discount.status]}
                  {discount.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{discount.description}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Discount:</span>
                <span className="font-semibold flex items-center gap-1">
                  {discount.percentage ? (
                    <><Percent className="h-3.5 w-3.5" />{discount.percentage}%</>
                  ) : (
                    formatCurrency(discount.fixedAmount || 0)
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Applied to:</span>
                <span className="font-medium">{discount.appliedTo}</span>
              </div>
              <div className="text-xs text-muted-foreground">
                Requested by {discount.requestedBy} on {new Date(discount.requestDate).toLocaleDateString()}
              </div>
              {discount.status === 'approved' && discount.approvedBy && (
                <div className="text-xs text-emerald-600 dark:text-emerald-400">
                  Approved by {discount.approvedBy} on {new Date(discount.approvalDate!).toLocaleDateString()}
                </div>
              )}
              {discount.status === 'pending' && (
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" className="flex-1 text-destructive hover:text-destructive">
                    <XCircle className="mr-1 h-3 w-3" /> Reject
                  </Button>
                  <Button size="sm" className="flex-1">
                    <CheckCircle className="mr-1 h-3 w-3" /> Approve
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
