import { useState } from 'react';
import { useTransactions } from '../hooks/useAccountingData';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpCircle, ArrowDownCircle, Plus, Search } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import { RecordIncomeExpenseDialog } from '../components/RecordIncomeExpenseDialog';

export default function IncomeExpensePage() {
  const { data: transactions = [] } = useTransactions();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [showDialog, setShowDialog] = useState(false);

  const filtered = transactions.filter(r => {
    const matchSearch = r.description.toLowerCase().includes(search.toLowerCase()) || r.category.toLowerCase().includes(search.toLowerCase());
    const matchTab = activeTab === 'all' || r.type === activeTab;
    return matchSearch && matchTab;
  });

  const totalIncome = transactions.filter(r => r.type === 'income').reduce((s, r) => s + Number(r.amount), 0);
  const totalExpense = transactions.filter(r => r.type === 'expense').reduce((s, r) => s + Number(r.amount), 0);

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight flex items-center gap-2.5">
            <div className="rounded-xl bg-primary/10 p-2 sm:p-2.5">
              <ArrowUpCircle className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
            </div>
            Income & Expense
          </h1>
          <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">Categorized revenue and expenditure management</p>
        </div>
        <Button onClick={() => setShowDialog(true)} className="shadow-[0_2px_8px_hsl(var(--primary)/0.25)] hover:shadow-[0_4px_16px_hsl(var(--primary)/0.35)] transition-shadow">
          <Plus className="mr-2 h-4 w-4" /> Record Entry
        </Button>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-emerald-500/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Income</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold text-emerald-600">{formatCurrency(totalIncome)}</p></CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-red-500/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Total Expenses</CardTitle></CardHeader>
          <CardContent><p className="text-xl sm:text-2xl font-bold text-red-500">{formatCurrency(totalExpense)}</p></CardContent>
        </Card>
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm group hover:border-primary/20 transition-colors">
          <CardHeader className="pb-2"><CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">Net Balance</CardTitle></CardHeader>
          <CardContent><p className={`text-xl sm:text-2xl font-bold ${totalIncome - totalExpense >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatCurrency(totalIncome - totalExpense)}</p></CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-start sm:items-center justify-between">
          <TabsList className="bg-muted/50 backdrop-blur-sm border border-border/30 p-1">
            <TabsTrigger value="all" className="text-xs sm:text-sm data-[state=active]:shadow-sm">All</TabsTrigger>
            <TabsTrigger value="income" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Income</TabsTrigger>
            <TabsTrigger value="expense" className="text-xs sm:text-sm data-[state=active]:shadow-sm">Expenses</TabsTrigger>
          </TabsList>
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 w-full sm:w-[220px] bg-card/60 border-border/50" />
          </div>
        </div>

        <TabsContent value={activeTab} className="mt-4">
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Date</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Type</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Category</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider hidden md:table-cell">Description</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider hidden lg:table-cell">Account</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider text-right">Amount</TableHead>
                      <TableHead className="text-xs font-semibold uppercase tracking-wider">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.length === 0 && (
                      <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No transactions found. Click "Record Entry" to add one.</TableCell></TableRow>
                    )}
                    {filtered.map(record => (
                      <TableRow key={record.id} className="hover:bg-muted/20 transition-colors">
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">{record.date}</TableCell>
                        <TableCell>
                          <Badge variant={record.type === 'income' ? 'default' : 'destructive'} className="text-[10px] sm:text-xs">
                            {record.type === 'income' ? <ArrowUpCircle className="mr-1 h-3 w-3" /> : <ArrowDownCircle className="mr-1 h-3 w-3" />}
                            {record.type}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm">{record.category}</TableCell>
                        <TableCell className="max-w-[200px] truncate text-sm hidden md:table-cell">{record.description}</TableCell>
                        <TableCell className="text-muted-foreground text-xs hidden lg:table-cell">{record.accountName}</TableCell>
                        <TableCell className={`text-right font-semibold text-sm ${record.type === 'income' ? 'text-emerald-600' : 'text-red-500'}`}>
                          {record.type === 'income' ? '+' : '-'}{formatCurrency(Number(record.amount))}
                        </TableCell>
                        <TableCell>
                          <Badge variant={record.status === 'approved' ? 'default' : record.status === 'pending' ? 'secondary' : 'destructive'} className="text-[10px] sm:text-xs">
                            {record.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <RecordIncomeExpenseDialog open={showDialog} onOpenChange={setShowDialog} />
    </div>
  );
}
