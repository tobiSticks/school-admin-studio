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
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight flex items-center gap-2.5">
            <div className="rounded-xl bg-primary/10 p-2 sm:p-2.5">
              <Landmark className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            </div>
            Bank & Cash
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">Bank reconciliation, cashbook & transaction tracking</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-border/50"><RefreshCw className="mr-2 h-4 w-4" /> Reconcile</Button>
          <Button className="shadow-[0_2px_8px_hsl(var(--primary)/0.25)]"><Plus className="mr-2 h-4 w-4" /> Add Account</Button>
        </div>
      </div>

      <Card className="border-border/50 bg-gradient-to-r from-primary/5 via-accent/3 to-transparent backdrop-blur-sm overflow-hidden">
        <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Bank Balance</CardTitle></CardHeader>
        <CardContent><p className="text-2xl sm:text-3xl font-bold text-primary">{formatCurrency(totalBankBalance)}</p></CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50 backdrop-blur-sm border border-border/30 p-1">
          <TabsTrigger value="accounts" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Bank Accounts</TabsTrigger>
          <TabsTrigger value="cashbook" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Cashbook</TabsTrigger>
          <TabsTrigger value="reconciliation" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Reconciliation</TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="space-y-4 mt-4">
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {bankAccounts.map(bank => (
              <Card key={bank.id} className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-primary/20 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-primary/60 via-accent/40 to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-sm sm:text-base">{bank.bankName}</CardTitle>
                      <CardDescription className="text-xs mt-0.5">{bank.accountName}</CardDescription>
                    </div>
                    <Badge variant={bank.status === 'active' ? 'default' : 'secondary'} className="text-[10px] sm:text-xs">{bank.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-xl sm:text-2xl font-bold">{formatCurrency(bank.balance)}</p>
                  <div className="text-[11px] sm:text-xs text-muted-foreground space-y-1">
                    <p>Account: {bank.accountNumber}</p>
                    <p>Type: {bank.type.replace('_', ' ')}</p>
                    <p>Last Reconciled: {bank.lastReconciled}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="cashbook" className="mt-4">
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Cashbook</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Daily cash transactions</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Date</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Description</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider hidden sm:table-cell">Reference</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider hidden md:table-cell">Category</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Debit</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Credit</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Balance</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cashbook.map(entry => (
                      <TableRow key={entry.id} className="hover:bg-muted/20 transition-colors">
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">{entry.date}</TableCell>
                        <TableCell className="text-sm">{entry.description}</TableCell>
                        <TableCell className="font-mono text-xs hidden sm:table-cell">{entry.reference}</TableCell>
                        <TableCell className="hidden md:table-cell"><Badge variant="outline" className="text-[10px]">{entry.category}</Badge></TableCell>
                        <TableCell className="text-right text-emerald-600 text-sm">{entry.debit > 0 ? formatCurrency(entry.debit) : '—'}</TableCell>
                        <TableCell className="text-right text-red-500 text-sm">{entry.credit > 0 ? formatCurrency(entry.credit) : '—'}</TableCell>
                        <TableCell className="text-right font-semibold text-sm">{formatCurrency(entry.balance)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reconciliation" className="space-y-3 sm:space-y-4 mt-4">
          {reconciliations.map(rec => (
            <Card key={rec.id} className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden hover:border-primary/15 transition-colors">
              <CardContent className="p-4">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-2 mb-3">
                  <h4 className="font-semibold text-sm sm:text-base">{rec.accountName}</h4>
                  <Badge variant={rec.status === 'matched' ? 'default' : 'destructive'} className="text-[10px] sm:text-xs">{rec.status}</Badge>
                </div>
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  <div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wide">Expected</p>
                    <p className="font-semibold text-sm sm:text-base mt-0.5">{formatCurrency(rec.expectedBalance)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wide">Actual</p>
                    <p className="font-semibold text-sm sm:text-base mt-0.5">{formatCurrency(rec.actualBalance)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wide">Difference</p>
                    <p className={`font-semibold text-sm sm:text-base mt-0.5 ${rec.difference === 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                      {formatCurrency(Math.abs(rec.difference))}
                    </p>
                  </div>
                </div>
                <p className="text-[10px] sm:text-xs text-muted-foreground mt-3">Last reconciled: {rec.lastReconciled}</p>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
