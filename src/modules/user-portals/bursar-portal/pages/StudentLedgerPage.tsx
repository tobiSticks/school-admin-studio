import { useState } from 'react';
import { useBursarPortal } from '../contexts/BursarPortalContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

export default function StudentLedgerPage() {
  const { ledgerEntries } = useBursarPortal();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  // Get unique students
  const students = [...new Map(ledgerEntries.map(e => [e.studentId, { id: e.studentId, name: e.studentName, className: e.className }])).values()];
  const [selectedStudent, setSelectedStudent] = useState('all');

  const filtered = ledgerEntries.filter(entry => {
    const matchesSearch = entry.description.toLowerCase().includes(searchTerm.toLowerCase()) || entry.reference.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || entry.type === typeFilter;
    const matchesStudent = selectedStudent === 'all' || entry.studentId === selectedStudent;
    return matchesSearch && matchesType && matchesStudent;
  });

  const totalDebits = filtered.filter(e => e.type === 'debit').reduce((s, e) => s + e.amount, 0);
  const totalCredits = filtered.filter(e => e.type === 'credit').reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Student Ledger</h1>
        <p className="text-muted-foreground">Real-time account history with debit/credit tracking</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Debits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <ArrowUpRight className="h-5 w-5 text-destructive" />
              <span className="text-2xl font-bold text-destructive">{formatCurrency(totalDebits)}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Credits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <ArrowDownLeft className="h-5 w-5 text-emerald-600" />
              <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(totalCredits)}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Net Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold">{formatCurrency(totalDebits - totalCredits)}</span>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search entries..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
        </div>
        <Select value={selectedStudent} onValueChange={setSelectedStudent}>
          <SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Students</SelectItem>
            {students.map(s => (
              <SelectItem key={s.id} value={s.id}>{s.name} ({s.className})</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="debit">Debits</SelectItem>
            <SelectItem value="credit">Credits</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-3 font-medium">Date</th>
                  <th className="text-left p-3 font-medium">Student</th>
                  <th className="text-left p-3 font-medium">Description</th>
                  <th className="text-left p-3 font-medium">Category</th>
                  <th className="text-center p-3 font-medium">Type</th>
                  <th className="text-right p-3 font-medium">Amount</th>
                  <th className="text-right p-3 font-medium">Balance</th>
                  <th className="text-left p-3 font-medium">Reference</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(entry => (
                  <tr key={entry.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3 text-muted-foreground whitespace-nowrap">{new Date(entry.date).toLocaleDateString()}</td>
                    <td className="p-3">
                      <div>
                        <div className="font-medium">{entry.studentName}</div>
                        <div className="text-xs text-muted-foreground">{entry.className}</div>
                      </div>
                    </td>
                    <td className="p-3">{entry.description}</td>
                    <td className="p-3"><Badge variant="outline">{entry.category}</Badge></td>
                    <td className="p-3 text-center">
                      <Badge className={entry.type === 'debit' ? 'bg-destructive/10 text-destructive' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'}>
                        {entry.type === 'debit' ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownLeft className="h-3 w-3 mr-1" />}
                        {entry.type}
                      </Badge>
                    </td>
                    <td className={`p-3 text-right font-semibold ${entry.type === 'debit' ? 'text-destructive' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      {entry.type === 'debit' ? '+' : '-'}{formatCurrency(entry.amount)}
                    </td>
                    <td className="p-3 text-right font-medium">{formatCurrency(entry.balance)}</td>
                    <td className="p-3 font-mono text-xs text-muted-foreground">{entry.reference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
