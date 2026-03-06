import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shield, Search } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export default function AuditTrailPage() {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  // Use the existing user_activity_logs table for audit trail
  const { data: auditLog = [] } = useQuery({
    queryKey: ['accounting-audit-trail'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data: schoolId } = await supabase.rpc('get_user_school_id', { _user_id: user.id });
      if (!schoolId) return [];
      const { data, error } = await supabase
        .from('user_activity_logs')
        .select('*')
        .eq('school_id', schoolId)
        .order('performed_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data || [];
    },
  });

  const categories = [...new Set(auditLog.map(a => a.action_category))];

  const filtered = auditLog.filter(entry => {
    const matchSearch = entry.action.toLowerCase().includes(search.toLowerCase()) || entry.user_name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = filterCategory === 'all' || entry.action_category === filterCategory;
    return matchSearch && matchCategory;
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
        <p className="text-muted-foreground mt-1.5 text-sm sm:text-base ml-[52px] sm:ml-[60px]">Full activity logs and tracking</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search audit logs..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 bg-card/60 border-border/50 focus:border-primary/40" />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-[200px] bg-card/60 border-border/50">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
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
                  <TableHead className="text-xs font-semibold uppercase tracking-wider hidden sm:table-cell">Category</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider hidden md:table-cell">Portal</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider hidden lg:table-cell">IP Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No audit logs found.</TableCell></TableRow>
                )}
                {filtered.map(entry => (
                  <TableRow key={entry.id} className="hover:bg-muted/20 transition-colors">
                    <TableCell className="text-xs whitespace-nowrap">
                      {new Date(entry.performed_at).toLocaleDateString()} {new Date(entry.performed_at).toLocaleTimeString()}
                    </TableCell>
                    <TableCell className="font-medium text-sm">{entry.user_name}</TableCell>
                    <TableCell><Badge variant="outline" className="text-[10px] sm:text-xs">{entry.action}</Badge></TableCell>
                    <TableCell className="hidden sm:table-cell"><Badge variant="secondary" className="text-[10px] sm:text-xs">{entry.action_category}</Badge></TableCell>
                    <TableCell className="text-muted-foreground text-xs hidden md:table-cell">{entry.portal || '—'}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground hidden lg:table-cell">{entry.ip_address || '—'}</TableCell>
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
