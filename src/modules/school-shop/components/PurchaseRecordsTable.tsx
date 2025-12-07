import { useState } from 'react';
import { FileText, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PurchaseRecord } from '../types';
import { formatCurrency } from '@/lib/currency';

interface PurchaseRecordsTableProps {
  records: PurchaseRecord[];
}

export const PurchaseRecordsTable = ({ records }: PurchaseRecordsTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredRecords = records.filter(
    (record) =>
      record.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.customerId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusVariant = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      completed: 'default',
      pending: 'secondary',
      cancelled: 'destructive',
    };
    return variants[status] || 'default';
  };

  const getCustomerTypeBadge = (type: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'outline'> = {
      student: 'default',
      staff: 'secondary',
      visitor: 'outline',
      other: 'outline',
    };
    return variants[type] || 'outline';
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Customer Purchase Records
          </CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date & Time</TableHead>
              <TableHead>Customer ID</TableHead>
              <TableHead>Customer Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredRecords.map((record) => (
              <TableRow key={record.id}>
                <TableCell>
                  <div className="text-sm">
                    <div>{record.date}</div>
                    <div className="text-muted-foreground">{record.time}</div>
                  </div>
                </TableCell>
                <TableCell className="font-medium">{record.customerId}</TableCell>
                <TableCell>{record.customerName}</TableCell>
                <TableCell>
                  <Badge variant={getCustomerTypeBadge(record.customerType)}>
                    {record.customerType}
                  </Badge>
                </TableCell>
                <TableCell>{record.items.length} item(s)</TableCell>
                <TableCell className="font-medium">
                  {formatCurrency(record.totalAmount)}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{record.paymentMethod}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(record.status)}>
                    {record.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
