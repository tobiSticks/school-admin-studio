import { useState } from 'react';
import { useBursarPortal } from '../contexts/BursarPortalContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, History, CreditCard, FileText, Award, RotateCcw, Settings, CheckCircle, XCircle } from 'lucide-react';

export default function AuditTrailPage() {
  const { auditTrail } = useBursarPortal();
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const filtered = auditTrail.filter(entry => {
    const matchesSearch = entry.description.toLowerCase().includes(searchTerm.toLowerCase()) || entry.performedBy.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAction = actionFilter === 'all' || entry.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  const actionIcons: Record<string, React.ReactNode> = {
    payment_recorded: <CreditCard className="h-4 w-4 text-emerald-600" />,
    invoice_created: <FileText className="h-4 w-4 text-blue-600" />,
    fee_created: <FileText className="h-4 w-4 text-primary" />,
    discount_applied: <Award className="h-4 w-4 text-amber-600" />,
    refund_processed: <RotateCcw className="h-4 w-4 text-orange-600" />,
    expense_approved: <CheckCircle className="h-4 w-4 text-emerald-600" />,
    expense_rejected: <XCircle className="h-4 w-4 text-destructive" />,
    settings_changed: <Settings className="h-4 w-4 text-muted-foreground" />,
  };

  const actionLabels: Record<string, string> = {
    payment_recorded: 'Payment',
    invoice_created: 'Invoice',
    fee_created: 'Fee Created',
    discount_applied: 'Discount',
    refund_processed: 'Refund',
    expense_approved: 'Expense Approved',
    expense_rejected: 'Expense Rejected',
    settings_changed: 'Settings',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <History className="h-6 w-6" /> Audit Trail
        </h1>
        <p className="text-muted-foreground">Complete log of all financial transactions and actions</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search audit trail..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
        <Select value={actionFilter} onValueChange={setActionFilter}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="payment_recorded">Payments</SelectItem>
            <SelectItem value="invoice_created">Invoices</SelectItem>
            <SelectItem value="fee_created">Fee Creation</SelectItem>
            <SelectItem value="discount_applied">Discounts</SelectItem>
            <SelectItem value="refund_processed">Refunds</SelectItem>
            <SelectItem value="expense_approved">Expense Approved</SelectItem>
            <SelectItem value="expense_rejected">Expense Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="divide-y">
            {filtered.map(entry => (
              <div key={entry.id} className="p-4 hover:bg-muted/30 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 p-2 rounded-lg bg-muted/50 shrink-0">
                    {actionIcons[entry.action]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-sm">{entry.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">{entry.details}</p>
                      </div>
                      <Badge variant="outline" className="shrink-0 text-xs">
                        {actionLabels[entry.action]}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>By: <span className="font-medium text-foreground">{entry.performedBy}</span></span>
                      <span>Role: <span className="font-medium">{entry.performedByRole}</span></span>
                      <span>{new Date(entry.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
