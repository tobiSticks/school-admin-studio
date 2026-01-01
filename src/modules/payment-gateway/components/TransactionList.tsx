import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { usePaymentGateway } from '../contexts/PaymentGatewayContext';
import { PaymentTransaction, PaymentStatus } from '../types';
import { 
  Search, 
  Filter, 
  Eye, 
  RotateCcw, 
  Download, 
  CreditCard, 
  Building2, 
  Wallet,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  MoreHorizontal
} from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';

const statusConfig: Record<PaymentStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: React.ReactNode }> = {
  pending: { label: 'Pending', variant: 'secondary', icon: <Clock className="h-3 w-3" /> },
  processing: { label: 'Processing', variant: 'outline', icon: <AlertCircle className="h-3 w-3" /> },
  completed: { label: 'Completed', variant: 'default', icon: <CheckCircle2 className="h-3 w-3" /> },
  failed: { label: 'Failed', variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
  refunded: { label: 'Refunded', variant: 'outline', icon: <RotateCcw className="h-3 w-3" /> },
  cancelled: { label: 'Cancelled', variant: 'secondary', icon: <XCircle className="h-3 w-3" /> }
};

const methodIcons = {
  card: <CreditCard className="h-4 w-4" />,
  bank_transfer: <Building2 className="h-4 w-4" />,
  wallet: <Wallet className="h-4 w-4" />,
  ussd: <MoreHorizontal className="h-4 w-4" />,
  cash: <Wallet className="h-4 w-4" />
};

export const TransactionList: React.FC = () => {
  const { transactions, formatCurrency, refundPayment, isProcessing } = usePaymentGateway();
  const { toast } = useToast();
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');
  const [selectedTransaction, setSelectedTransaction] = useState<PaymentTransaction | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showRefund, setShowRefund] = useState(false);
  const [refundReason, setRefundReason] = useState('');

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = 
      t.reference.toLowerCase().includes(search.toLowerCase()) ||
      t.customerName?.toLowerCase().includes(search.toLowerCase()) ||
      t.customerEmail?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesMethod = methodFilter === 'all' || t.method === methodFilter;
    return matchesSearch && matchesStatus && matchesMethod;
  });

  const handleRefund = async () => {
    if (!selectedTransaction) return;
    
    const success = await refundPayment(selectedTransaction.id, undefined, refundReason);
    
    if (success) {
      toast({
        title: 'Refund Processed',
        description: `Refund of ${formatCurrency(selectedTransaction.amount)} has been initiated.`
      });
      setShowRefund(false);
      setRefundReason('');
      setSelectedTransaction(null);
    } else {
      toast({
        title: 'Refund Failed',
        description: 'Unable to process refund. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const exportTransactions = () => {
    const csv = [
      ['Reference', 'Date', 'Customer', 'Amount', 'Fee', 'Net', 'Status', 'Method', 'Provider'].join(','),
      ...filteredTransactions.map(t => [
        t.reference,
        format(new Date(t.createdAt), 'yyyy-MM-dd HH:mm'),
        t.customerName,
        t.amount,
        t.fee,
        t.netAmount,
        t.status,
        t.method,
        t.provider
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <CardTitle>Transactions</CardTitle>
          <Button variant="outline" size="sm" onClick={exportTransactions}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by reference, name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="refunded">Refunded</SelectItem>
            </SelectContent>
          </Select>
          <Select value={methodFilter} onValueChange={setMethodFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Methods</SelectItem>
              <SelectItem value="card">Card</SelectItem>
              <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
              <SelectItem value="wallet">Wallet</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <ScrollArea className="h-[500px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reference</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTransactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No transactions found
                  </TableCell>
                </TableRow>
              ) : (
                filteredTransactions.map(transaction => (
                  <TableRow key={transaction.id}>
                    <TableCell className="font-mono text-xs">
                      {transaction.reference.slice(0, 15)}...
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(transaction.createdAt), 'MMM dd, HH:mm')}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{transaction.customerName}</p>
                        <p className="text-xs text-muted-foreground">{transaction.customerEmail}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {methodIcons[transaction.method]}
                        <span className="text-sm capitalize">{transaction.method.replace('_', ' ')}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(transaction.amount)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusConfig[transaction.status].variant} className="gap-1">
                        {statusConfig[transaction.status].icon}
                        {statusConfig[transaction.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => {
                            setSelectedTransaction(transaction);
                            setShowDetails(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {transaction.status === 'completed' && (
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              setSelectedTransaction(transaction);
                              setShowRefund(true);
                            }}
                          >
                            <RotateCcw className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>

      {/* Transaction Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Transaction Details</DialogTitle>
          </DialogHeader>
          {selectedTransaction && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Reference</Label>
                  <p className="font-mono text-sm">{selectedTransaction.reference}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <Badge variant={statusConfig[selectedTransaction.status].variant} className="mt-1">
                    {statusConfig[selectedTransaction.status].label}
                  </Badge>
                </div>
                <div>
                  <Label className="text-muted-foreground">Amount</Label>
                  <p className="font-semibold">{formatCurrency(selectedTransaction.amount)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Fee</Label>
                  <p>{formatCurrency(selectedTransaction.fee)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Net Amount</Label>
                  <p className="font-semibold text-primary">{formatCurrency(selectedTransaction.netAmount)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Provider</Label>
                  <p className="capitalize">{selectedTransaction.provider}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Method</Label>
                  <p className="capitalize">{selectedTransaction.method.replace('_', ' ')}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Date</Label>
                  <p className="text-sm">{format(new Date(selectedTransaction.createdAt), 'PPpp')}</p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Customer</Label>
                <p>{selectedTransaction.customerName}</p>
                <p className="text-sm text-muted-foreground">{selectedTransaction.customerEmail}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <p>{selectedTransaction.description}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Refund Dialog */}
      <Dialog open={showRefund} onOpenChange={setShowRefund}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Process Refund</DialogTitle>
          </DialogHeader>
          {selectedTransaction && (
            <div className="space-y-4">
              <p>
                Refund <strong>{formatCurrency(selectedTransaction.amount)}</strong> to {selectedTransaction.customerName}?
              </p>
              <div className="space-y-2">
                <Label>Reason for refund</Label>
                <Textarea
                  placeholder="Enter refund reason..."
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRefund(false)}>Cancel</Button>
            <Button onClick={handleRefund} disabled={isProcessing}>
              {isProcessing ? 'Processing...' : 'Confirm Refund'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
};
