import { useState } from 'react';
import { useChartOfAccounts, useAllJournalEntriesWithLines } from '../hooks/useAccountingData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Plus, Search, Filter } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { CreateJournalEntryDialog } from '../components/CreateJournalEntryDialog';

export default function GeneralLedgerPage() {
  const { data: chartOfAccounts = [] } = useChartOfAccounts();
  const { data: journalEntries = [] } = useAllJournalEntriesWithLines();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('accounts');
  const [showJournalDialog, setShowJournalDialog] = useState(false);

  const filteredAccounts = chartOfAccounts.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) || a.code.includes(search)
  );

  // Compute trial balance from chart of accounts
  const trialBalance = chartOfAccounts.filter(a => a.is_active && Number(a.balance) !== 0).map(a => ({
    accountCode: a.code,
    accountName: a.name,
    debit: ['asset', 'expense'].includes(a.type) ? Number(a.balance) : 0,
    credit: ['liability', 'equity', 'revenue'].includes(a.type) ? Number(a.balance) : 0,
  }));

  const totalDebits = trialBalance.reduce((s, r) => s + r.debit, 0);
  const totalCredits = trialBalance.reduce((s, r) => s + r.credit, 0);

  const typeColors: Record<string, string> = {
    asset: 'default', liability: 'destructive', equity: 'secondary', revenue: 'default', expense: 'destructive'
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-transparent rounded-2xl -z-10 -mx-2 -my-2 px-2 py-2" />
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight flex items-center gap-2.5">
            <div className="rounded-xl bg-primary/10 p-2 sm:p-2.5">
              <BookOpen className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            </div>
            General Ledger
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">Chart of accounts, journal entries & trial balance</p>
        </div>
        <Button onClick={() => setShowJournalDialog(true)} className="shadow-[0_2px_8px_hsl(var(--primary)/0.25)] hover:shadow-[0_4px_16px_hsl(var(--primary)/0.35)] transition-shadow">
          <Plus className="mr-2 h-4 w-4" /> New Journal Entry
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/50 backdrop-blur-sm border border-border/30 p-1">
          <TabsTrigger value="accounts" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Chart of Accounts</TabsTrigger>
          <TabsTrigger value="journal" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Journal Entries</TabsTrigger>
          <TabsTrigger value="trial" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Trial Balance</TabsTrigger>
        </TabsList>

        <TabsContent value="accounts" className="space-y-4 mt-4">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search accounts..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-card/60 border-border/50 focus:border-primary/40" />
            </div>
            <Button variant="outline" className="border-border/50"><Filter className="mr-2 h-4 w-4" /> Filter</Button>
          </div>
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Code</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Account Name</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Type</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Balance</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAccounts.length === 0 && (
                      <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">No accounts found. Add accounts via the admin panel.</TableCell></TableRow>
                    )}
                    {filteredAccounts.map(account => (
                      <TableRow key={account.id} className="hover:bg-muted/20 transition-colors">
                        <TableCell className="font-mono text-xs sm:text-sm">{account.code}</TableCell>
                        <TableCell className="font-medium text-sm">{account.name}</TableCell>
                        <TableCell>
                          <Badge variant={typeColors[account.type] as any} className="text-[10px] sm:text-xs">{account.type}</Badge>
                        </TableCell>
                        <TableCell className="text-right font-semibold text-sm">{formatCurrency(Number(account.balance))}</TableCell>
                        <TableCell>
                          <Badge variant={account.is_active ? 'default' : 'secondary'} className="text-[10px] sm:text-xs">{account.is_active ? 'Active' : 'Inactive'}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="journal" className="space-y-4 mt-4">
          {journalEntries.length === 0 && (
            <Card className="border-border/50 bg-card/80 backdrop-blur-sm"><CardContent className="py-8 text-center text-muted-foreground">No journal entries yet. Click "New Journal Entry" to create one.</CardContent></Card>
          )}
          {journalEntries.map(entry => (
            <Card key={entry.id} className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden hover:border-primary/15 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-2">
                  <div>
                    <CardTitle className="text-sm sm:text-base">{entry.reference} — {entry.description}</CardTitle>
                    <CardDescription className="text-xs mt-1">{entry.date}</CardDescription>
                  </div>
                  <Badge variant={entry.status === 'posted' ? 'default' : entry.status === 'draft' ? 'secondary' : 'destructive'} className="text-[10px] sm:text-xs">
                    {entry.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/20 hover:bg-muted/20">
                        <TableHead className="text-xs">Code</TableHead>
                        <TableHead className="text-xs">Account</TableHead>
                        <TableHead className="text-xs text-right">Debit</TableHead>
                        <TableHead className="text-xs text-right">Credit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(entry.lines || []).map((line: any, i: number) => (
                        <TableRow key={i}>
                          <TableCell className="font-mono text-xs">{line.accountCode}</TableCell>
                          <TableCell className="text-sm">{line.accountName}</TableCell>
                          <TableCell className="text-right text-sm">{Number(line.debit) > 0 ? formatCurrency(Number(line.debit)) : '—'}</TableCell>
                          <TableCell className="text-right text-sm">{Number(line.credit) > 0 ? formatCurrency(Number(line.credit)) : '—'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="trial" className="space-y-4 mt-4">
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Trial Balance</CardTitle>
              <CardDescription className="text-xs sm:text-sm">Generated from chart of accounts</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Code</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Account</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Debit (₦)</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Credit (₦)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {trialBalance.length === 0 && (
                      <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No balances to display.</TableCell></TableRow>
                    )}
                    {trialBalance.map(row => (
                      <TableRow key={row.accountCode} className="hover:bg-muted/20">
                        <TableCell className="font-mono text-xs sm:text-sm">{row.accountCode}</TableCell>
                        <TableCell className="text-sm">{row.accountName}</TableCell>
                        <TableCell className="text-right text-sm">{row.debit > 0 ? formatCurrency(row.debit) : '—'}</TableCell>
                        <TableCell className="text-right text-sm">{row.credit > 0 ? formatCurrency(row.credit) : '—'}</TableCell>
                      </TableRow>
                    ))}
                    {trialBalance.length > 0 && (
                      <TableRow className="font-bold bg-primary/5 border-t-2 border-primary/20">
                        <TableCell colSpan={2} className="text-sm">Total</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(totalDebits)}</TableCell>
                        <TableCell className="text-right text-sm">{formatCurrency(totalCredits)}</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CreateJournalEntryDialog open={showJournalDialog} onOpenChange={setShowJournalDialog} />
    </div>
  );
}
