import { useState } from 'react';
import { useBankAccounts } from '../hooks/useAccountingData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Landmark, RefreshCw, Plus } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { AddBankAccountDialog } from '../components/AddBankAccountDialog';

export default function BankCashPage() {
  const { data: bankAccounts = [] } = useBankAccounts();
  const [activeTab, setActiveTab] = useState('accounts');
  const [showDialog, setShowDialog] = useState(false);

  const totalBankBalance = bankAccounts.reduce((s, b) => s + Number(b.balance), 0);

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
          <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">Bank accounts, cashbook & reconciliation</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-border/50"><RefreshCw className="mr-2 h-4 w-4" /> Reconcile</Button>
          <Button onClick={() => setShowDialog(true)} className="shadow-[0_2px_8px_hsl(var(--primary)/0.25)]"><Plus className="mr-2 h-4 w-4" /> Add Account</Button>
        </div>
      </div>

      <Card className="border-border/50 bg-gradient-to-r from-primary/5 via-accent/3 to-transparent backdrop-blur-sm overflow-hidden">
        <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Bank Balance</CardTitle></CardHeader>
        <CardContent><p className="text-2xl sm:text-3xl font-bold text-primary">{formatCurrency(totalBankBalance)}</p></CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50 backdrop-blur-sm border border-border/30 p-1">
          <TabsTrigger value="accounts" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Bank Accounts</TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="space-y-4 mt-4">
          {bankAccounts.length === 0 && (
            <Card className="border-border/50 bg-card/80 backdrop-blur-sm"><CardContent className="py-8 text-center text-muted-foreground">No bank accounts registered. Click "Add Account" to get started.</CardContent></Card>
          )}
          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {bankAccounts.map(bank => (
              <Card key={bank.id} className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-primary/20 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden relative">
                <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-primary/60 via-accent/40 to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-sm sm:text-base">{bank.bank_name}</CardTitle>
                      <CardDescription className="text-xs mt-0.5">{bank.account_name}</CardDescription>
                    </div>
                    <Badge variant={bank.status === 'active' ? 'default' : 'secondary'} className="text-[10px] sm:text-xs">{bank.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-xl sm:text-2xl font-bold">{formatCurrency(Number(bank.balance))}</p>
                  <div className="text-[11px] sm:text-xs text-muted-foreground space-y-1">
                    <p>Account: {bank.account_number}</p>
                    <p>Type: {bank.type.replace('_', ' ')}</p>
                    {bank.last_reconciled && <p>Last Reconciled: {bank.last_reconciled}</p>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <AddBankAccountDialog open={showDialog} onOpenChange={setShowDialog} />
    </div>
  );
}
