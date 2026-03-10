import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Wallet, Search, Plus, Users, TrendingUp, History, MoreVertical, Ban, CheckCircle, Loader2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useWallet } from '../contexts/WalletContext';
import { AdminAddFundsDialog } from './AdminAddFundsDialog';
import { formatNaira } from '../lib/utils';

export const AdminWalletTab = () => {
  const { fetchAllWallets, adminCreditWallet, adminUpdateWalletStatus } = useWallet();
  const [wallets, setWallets] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWallet, setSelectedWallet] = useState<any | null>(null);
  const [showAddFundsDialog, setShowAddFundsDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadWallets();
  }, []);

  const loadWallets = async () => {
    setIsLoading(true);
    const data = await fetchAllWallets();
    setWallets(data);
    setIsLoading(false);
  };

  const filteredWallets = wallets.filter(w => {
    const name = w.profiles?.full_name || '';
    const email = w.profiles?.email || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase()) || email.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const totalBalance = wallets.reduce((sum, w) => sum + (w.available_balance || 0), 0);
  const activeWallets = wallets.filter(w => w.status === 'active').length;

  const handleAddFunds = async (walletId: string, userId: string, amount: number, reason: string) => {
    await adminCreditWallet(walletId, userId, amount, reason);
    await loadWallets();
  };

  const handleToggleStatus = async (walletId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    await adminUpdateWalletStatus(walletId, newStatus);
    await loadWallets();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20">Active</Badge>;
      case 'suspended': return <Badge variant="destructive">Suspended</Badge>;
      case 'frozen': return <Badge variant="secondary">Frozen</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{formatNaira(totalBalance)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium">Active Wallets</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{activeWallets} <span className="text-sm text-muted-foreground font-normal">of {wallets.length}</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium">Total Parents</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{wallets.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Parent Wallets</CardTitle>
              <CardDescription>Manage parent wallets</CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search parents..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-9" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Parent</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredWallets.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No wallets found</TableCell></TableRow>
                ) : filteredWallets.map(w => (
                  <TableRow key={w.id}>
                    <TableCell>
                      <p className="font-medium">{w.profiles?.full_name || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground">{w.profiles?.email}</p>
                    </TableCell>
                    <TableCell className="text-right font-medium">{formatNaira(w.available_balance || 0)}</TableCell>
                    <TableCell className="hidden sm:table-cell">{getStatusBadge(w.status)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setSelectedWallet(w); setShowAddFundsDialog(true); }}>
                            <Plus className="h-4 w-4 mr-2" /> Add Funds
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggleStatus(w.id, w.status)}>
                            {w.status === 'active' ? <><Ban className="h-4 w-4 mr-2" /> Suspend</> : <><CheckCircle className="h-4 w-4 mr-2" /> Activate</>}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>

      <AdminAddFundsDialog
        open={showAddFundsDialog}
        onClose={() => { setShowAddFundsDialog(false); setSelectedWallet(null); }}
        wallet={selectedWallet}
        onAddFunds={handleAddFunds}
      />
    </div>
  );
};
