import { useState } from 'react';
import { useAccountantPortal } from '../contexts/AccountantPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Landmark, RefreshCw, Plus } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';

export default function BankCashPage() {
  const { bankAccounts, cashbook, reconciliations } = useAccountantPortal();
  const [activeTab, setActiveTab] = useState('accounts');

  const totalBankBalance = bankAccounts.reduce((s, b) => s + b.balance, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Landmark className="h-8 w-8 text-primary" />
            Bank & Cash Management
          </h1>
          <p className="text-muted-foreground mt-1">Bank reconciliation, cashbook & transaction tracking</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><RefreshCw className="mr-2 h-4 w-4" /> Reconcile</Button>
          <Button><Plus className="mr-2 h-4 w-4" /> Add Account</Button>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Bank Balance</CardTitle></CardHeader>
        <CardContent><p className="text-3xl font-bold text-primary">{formatCurrency(totalBankBalance)}</p></CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="accounts">Bank Accounts</TabsTrigger>
          <TabsTrigger value="cashbook">Cashbook</TabsTrigger>
          <TabsTrigger value="reconciliation">Reconciliation</TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            {bankAccounts.map(bank => (
              <Card key={bank.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-base">{bank.bankName}</CardTitle>
                      <CardDescription>{bank.accountName}</CardDescription>
                    </div>
                    <Badge variant={bank.status === 'active' ? 'default' : 'secondary'}>{bank.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-2xl font-bold">{formatCurrency(bank.balance)}</p>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Account: {bank.accountNumber}</p>
                    <p>Type: {bank.type.replace('_', ' ')}</p>
                    <p>Last Reconciled: {bank.lastReconciled}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="cashbook">
          <Card>
            <CardHeader>
              <CardTitle>Cashbook</CardTitle>
              <CardDescription>Daily cash transactions</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="text-right">Debit</TableHead>
                    <TableHead className="text-right">Credit</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cashbook.map(entry => (
                    <TableRow key={entry.id}>
                      <TableCell>{entry.date}</TableCell>
                      <TableCell>{entry.description}</TableCell>
                      <TableCell className="font-mono text-sm">{entry.reference}</TableCell>
                      <TableCell><Badge variant="outline">{entry.category}</Badge></TableCell>
                      <TableCell className="text-right text-green-600">{entry.debit > 0 ? formatCurrency(entry.debit) : '—'}</TableCell>
                      <TableCell className="text-right text-red-600">{entry.credit > 0 ? formatCurrency(entry.credit) : '—'}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(entry.balance)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reconciliation" className="space-y-4">
          {reconciliations.map(rec => (
            <Card key={rec.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-semibold">{rec.accountName}</h4>
                  <Badge variant={rec.status === 'matched' ? 'default' : 'destructive'}>{rec.status}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Expected</p>
                    <p className="font-semibold">{formatCurrency(rec.expectedBalance)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Actual</p>
                    <p className="font-semibold">{formatCurrency(rec.actualBalance)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Difference</p>
                    <p className={`font-semibold ${rec.difference === 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(Math.abs(rec.difference))}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Last reconciled: {rec.lastReconciled}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
