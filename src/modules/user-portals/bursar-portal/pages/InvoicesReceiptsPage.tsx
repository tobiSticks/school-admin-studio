import { useState } from 'react';
import { useBursarPortal } from '../contexts/BursarPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FileText, Search, Download, Eye, Printer, Send } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

export default function InvoicesReceiptsPage() {
  const { invoices, receipts } = useBursarPortal();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeView, setActiveView] = useState<'invoices' | 'receipts'>('invoices');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedInvoice, setSelectedInvoice] = useState<string | null>(null);

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredReceipts = receipts.filter(rec =>
    rec.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || rec.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const invoiceStatusColors: Record<string, string> = {
    draft: 'bg-muted text-muted-foreground',
    sent: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
    overdue: 'bg-destructive/10 text-destructive',
    cancelled: 'bg-muted text-muted-foreground line-through',
  };

  const currentInvoice = selectedInvoice ? invoices.find(i => i.id === selectedInvoice) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Invoices & Receipts</h1>
          <p className="text-muted-foreground">Generate and manage invoices and payment receipts</p>
        </div>
        <div className="flex gap-2">
          <Button variant={activeView === 'invoices' ? 'default' : 'outline'} size="sm" onClick={() => setActiveView('invoices')}>
            <FileText className="mr-2 h-4 w-4" /> Invoices
          </Button>
          <Button variant={activeView === 'receipts' ? 'default' : 'outline'} size="sm" onClick={() => setActiveView('receipts')}>
            <FileText className="mr-2 h-4 w-4" /> Receipts
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder={`Search ${activeView}...`} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
        {activeView === 'invoices' && (
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="sent">Sent</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
            </SelectContent>
          </Select>
        )}
      </div>

      {activeView === 'invoices' ? (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">Invoice #</th>
                    <th className="text-left p-3 font-medium">Student</th>
                    <th className="text-left p-3 font-medium">Class</th>
                    <th className="text-right p-3 font-medium">Amount</th>
                    <th className="text-center p-3 font-medium">Status</th>
                    <th className="text-left p-3 font-medium">Issued</th>
                    <th className="text-left p-3 font-medium">Due</th>
                    <th className="text-center p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredInvoices.map(inv => (
                    <tr key={inv.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-3 font-mono text-xs font-medium">{inv.invoiceNumber}</td>
                      <td className="p-3 font-medium">{inv.studentName}</td>
                      <td className="p-3 text-muted-foreground">{inv.className}</td>
                      <td className="p-3 text-right font-semibold">{formatCurrency(inv.total)}</td>
                      <td className="p-3 text-center">
                        <Badge className={invoiceStatusColors[inv.status]}>{inv.status}</Badge>
                      </td>
                      <td className="p-3 text-muted-foreground">{new Date(inv.issuedDate).toLocaleDateString()}</td>
                      <td className="p-3 text-muted-foreground">{new Date(inv.dueDate).toLocaleDateString()}</td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setSelectedInvoice(inv.id)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-lg">
                              <DialogHeader>
                                <DialogTitle>Invoice {inv.invoiceNumber}</DialogTitle>
                              </DialogHeader>
                              {currentInvoice && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div><span className="text-muted-foreground">Student:</span> <span className="font-medium">{currentInvoice.studentName}</span></div>
                                    <div><span className="text-muted-foreground">Class:</span> <span className="font-medium">{currentInvoice.className}</span></div>
                                    <div><span className="text-muted-foreground">Issued:</span> <span>{new Date(currentInvoice.issuedDate).toLocaleDateString()}</span></div>
                                    <div><span className="text-muted-foreground">Due:</span> <span>{new Date(currentInvoice.dueDate).toLocaleDateString()}</span></div>
                                  </div>
                                  <div className="border rounded-lg overflow-hidden">
                                    <table className="w-full text-sm">
                                      <thead><tr className="bg-muted/50"><th className="text-left p-2">Description</th><th className="text-right p-2">Amount</th></tr></thead>
                                      <tbody>
                                        {currentInvoice.items.map((item, i) => (
                                          <tr key={i} className="border-t"><td className="p-2">{item.description}</td><td className="p-2 text-right">{formatCurrency(item.total)}</td></tr>
                                        ))}
                                      </tbody>
                                      <tfoot>
                                        <tr className="border-t font-semibold"><td className="p-2">Total</td><td className="p-2 text-right">{formatCurrency(currentInvoice.total)}</td></tr>
                                      </tfoot>
                                    </table>
                                  </div>
                                  <div className="flex gap-2">
                                    <Button size="sm" variant="outline" className="flex-1"><Printer className="mr-2 h-4 w-4" /> Print</Button>
                                    <Button size="sm" variant="outline" className="flex-1"><Download className="mr-2 h-4 w-4" /> PDF</Button>
                                    <Button size="sm" className="flex-1"><Send className="mr-2 h-4 w-4" /> Send</Button>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          <Button size="icon" variant="ghost" className="h-8 w-8"><Download className="h-4 w-4" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left p-3 font-medium">Receipt #</th>
                    <th className="text-left p-3 font-medium">Student</th>
                    <th className="text-left p-3 font-medium">Class</th>
                    <th className="text-right p-3 font-medium">Amount</th>
                    <th className="text-left p-3 font-medium">Method</th>
                    <th className="text-left p-3 font-medium">Date</th>
                    <th className="text-left p-3 font-medium">Issued By</th>
                    <th className="text-center p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReceipts.map(rec => (
                    <tr key={rec.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-3 font-mono text-xs font-medium">{rec.receiptNumber}</td>
                      <td className="p-3 font-medium">{rec.studentName}</td>
                      <td className="p-3 text-muted-foreground">{rec.className}</td>
                      <td className="p-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(rec.amount)}</td>
                      <td className="p-3"><Badge variant="outline" className="capitalize">{rec.paymentMethod.replace('_', ' ')}</Badge></td>
                      <td className="p-3 text-muted-foreground">{new Date(rec.paymentDate).toLocaleDateString()}</td>
                      <td className="p-3 text-muted-foreground">{rec.issuedBy}</td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1">
                          <Button size="icon" variant="ghost" className="h-8 w-8"><Printer className="h-4 w-4" /></Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8"><Download className="h-4 w-4" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
