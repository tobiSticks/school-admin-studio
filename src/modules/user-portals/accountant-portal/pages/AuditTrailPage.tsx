import { useState } from 'react';
import { useAccountantPortal } from '../contexts/AccountantPortalContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Search } from 'lucide-react';

export default function AuditTrailPage() {
  const { auditLog } = useAccountantPortal();
  const [search, setSearch] = useState('');
  const [filterModule, setFilterModule] = useState('all');

  const modules = [...new Set(auditLog.map(a => a.module))];

  const filtered = auditLog.filter(entry => {
    const matchSearch = entry.action.toLowerCase().includes(search.toLowerCase()) || entry.details.toLowerCase().includes(search.toLowerCase()) || entry.user.toLowerCase().includes(search.toLowerCase());
    const matchModule = filterModule === 'all' || entry.module === filterModule;
    return matchSearch && matchModule;
  });

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight flex items-center gap-2.5">
          <div className="rounded-xl bg-primary/10 p-2 sm:p-2.5">
            <Shield className="h-6 w-6 sm:h-7 sm:w-7 text-primary" />
          </div>
          Audit Trail
        </h1>
        <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">Full activity logs and role-based access control</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search audit logs..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-card/60 border-border/50 focus:border-primary/40" />
        </div>
        <Select value={filterModule} onValueChange={setFilterModule}>
          <SelectTrigger className="w-full sm:w-[200px] bg-card/60 border-border/50">
            <SelectValue placeholder="Filter by module" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Modules</SelectItem>
            {modules.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Activity Log</CardTitle>
          <CardDescription className="text-xs sm:text-sm">{filtered.length} entries found</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Timestamp</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">User</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider">Action</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider hidden sm:table-cell">Module</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider hidden md:table-cell">Details</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider hidden lg:table-cell">IP Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map(entry => (
                  <TableRow key={entry.id} className="hover:bg-muted/20 transition-colors">
                    <TableCell className="text-xs whitespace-nowrap">
                      {new Date(entry.timestamp).toLocaleDateString()} {new Date(entry.timestamp).toLocaleTimeString()}
                    </TableCell>
                    <TableCell className="font-medium text-sm">{entry.user}</TableCell>
                    <TableCell><Badge variant="outline" className="text-[10px] sm:text-xs">{entry.action}</Badge></TableCell>
                    <TableCell className="hidden sm:table-cell"><Badge variant="secondary" className="text-[10px] sm:text-xs">{entry.module}</Badge></TableCell>
                    <TableCell className="max-w-[250px] truncate text-muted-foreground text-xs hidden md:table-cell">{entry.details}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground hidden lg:table-cell">{entry.ipAddress}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
