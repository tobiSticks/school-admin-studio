import { useState } from 'react';
import { TrendingUp, Search } from 'lucide-react';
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
import { Sale } from '../types';

interface SalesTableProps {
  sales: Sale[];
}

export const SalesTable = ({ sales }: SalesTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSales = sales.filter(
    (sale) =>
      sale.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.productName.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            <TrendingUp className="h-5 w-5" />
            Sales Transactions
          </CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search sales..."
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
              <TableHead>Product</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead>Sold By</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSales.map((sale) => (
              <TableRow key={sale.id}>
                <TableCell>
                  <div className="text-sm">
                    <div>{sale.date}</div>
                    <div className="text-muted-foreground">{sale.time}</div>
                  </div>
                </TableCell>
                <TableCell>{sale.productName}</TableCell>
                <TableCell>{sale.customerName}</TableCell>
                <TableCell>
                  <Badge variant={getCustomerTypeBadge(sale.customerType)}>
                    {sale.customerType}
                  </Badge>
                </TableCell>
                <TableCell>{sale.quantity}</TableCell>
                <TableCell className="font-medium">
                  ₦{sale.totalPrice.toLocaleString()}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{sale.paymentMethod}</Badge>
                </TableCell>
                <TableCell>{sale.soldBy}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
};
