import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Filter, Eye, Printer, Copy, XCircle, Download } from 'lucide-react';
import { useReceipt } from '../contexts/ReceiptContext';
import { Receipt } from '../types';
import { formatCurrency, formatDateTime, getStatusColor, getPaymentMethodLabel } from '../lib/utils';
import { classOptions, paymentMethodOptions } from '../data/mockData';

interface ReceiptListProps {
  onViewReceipt: (receipt: Receipt) => void;
  onPrintReceipt: (receipt: Receipt) => void;
  onCancelReceipt: (receipt: Receipt) => void;
}

export function ReceiptList({ onViewReceipt, onPrintReceipt, onCancelReceipt }: ReceiptListProps) {
  const { receipts, duplicateReceipt, exportReceipts } = useReceipt();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [classFilter, setClassFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');

  const filteredReceipts = useMemo(() => {
    return receipts.filter(receipt => {
      const matchesSearch = 
        receipt.receiptNumber.toLowerCase().includes(search.toLowerCase()) ||
        receipt.studentName.toLowerCase().includes(search.toLowerCase()) ||
        receipt.admissionNumber.toLowerCase().includes(search.toLowerCase()) ||
        receipt.parentName.toLowerCase().includes(search.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || receipt.status === statusFilter;
      const matchesClass = classFilter === 'all' || receipt.className === classFilter;
      const matchesMethod = methodFilter === 'all' || receipt.paymentMethod === methodFilter;

      return matchesSearch && matchesStatus && matchesClass && matchesMethod;
    });
  }, [receipts, search, statusFilter, classFilter, methodFilter]);

  const handleDuplicate = (receipt: Receipt) => {
    duplicateReceipt(receipt.id);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <CardTitle>Receipt History</CardTitle>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => exportReceipts('excel')}>
              <Download className="h-4 w-4 mr-2" />
              Export Excel
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportReceipts('pdf')}>
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-col gap-4 mb-6 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by receipt no, student name, admission no..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="valid">Valid</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
          <Select value={classFilter} onValueChange={setClassFilter}>
            <SelectTrigger className="w-full md:w-[150px]">
              <SelectValue placeholder="Class" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {classOptions.map(cls => (
                <SelectItem key={cls} value={cls}>{cls}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={methodFilter} onValueChange={setMethodFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Payment Method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Methods</SelectItem>
              {paymentMethodOptions.map(method => (
                <SelectItem key={method.value} value={method.value}>{method.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Receipt No</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReceipts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    No receipts found
                  </TableCell>
                </TableRow>
              ) : (
                filteredReceipts.map((receipt) => (
                  <TableRow key={receipt.id}>
                    <TableCell className="font-medium">{receipt.receiptNumber}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{receipt.studentName}</div>
                        <div className="text-xs text-muted-foreground">{receipt.admissionNumber}</div>
                      </div>
                    </TableCell>
                    <TableCell>{receipt.className} {receipt.section}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{formatCurrency(receipt.amountPaid)}</div>
                        {receipt.balance > 0 && (
                          <div className="text-xs text-red-600">Bal: {formatCurrency(receipt.balance)}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getPaymentMethodLabel(receipt.paymentMethod)}</TableCell>
                    <TableCell className="text-sm">{formatDateTime(receipt.issuedDate)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(receipt.status)}>
                        {receipt.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => onViewReceipt(receipt)} title="View">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => onPrintReceipt(receipt)} title="Print">
                          <Printer className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDuplicate(receipt)} title="Duplicate">
                          <Copy className="h-4 w-4" />
                        </Button>
                        {receipt.status === 'valid' && (
                          <Button variant="ghost" size="icon" onClick={() => onCancelReceipt(receipt)} title="Cancel" className="text-red-600 hover:text-red-700">
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4 text-sm text-muted-foreground">
          Showing {filteredReceipts.length} of {receipts.length} receipts
        </div>
      </CardContent>
    </Card>
  );
}
