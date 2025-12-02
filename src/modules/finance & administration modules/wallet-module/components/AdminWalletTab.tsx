import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Wallet,
  Search,
  Plus,
  Users,
  TrendingUp,
  History,
  Eye,
  MoreVertical,
  ArrowUpRight,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { mockParentWallets, mockAdminFundingLogs, ParentWallet, AdminFundingLog } from '../data/mockParentWallets';
import { AdminAddFundsDialog } from './AdminAddFundsDialog';
import { formatNaira, formatDate } from '../lib/utils';

export const AdminWalletTab = () => {
  const [wallets, setWallets] = useState<ParentWallet[]>(mockParentWallets);
  const [fundingLogs, setFundingLogs] = useState<AdminFundingLog[]>(mockAdminFundingLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWallet, setSelectedWallet] = useState<ParentWallet | null>(null);
  const [showAddFundsDialog, setShowAddFundsDialog] = useState(false);
  const [viewMode, setViewMode] = useState<'wallets' | 'logs'>('wallets');

  const filteredWallets = wallets.filter(
    (wallet) =>
      wallet.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wallet.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wallet.phone.includes(searchTerm)
  );

  const totalBalance = wallets.reduce((sum, w) => sum + w.balance.total, 0);
  const activeWallets = wallets.filter((w) => w.status === 'active').length;

  const handleAddFunds = (walletId: string, amount: number, reason: string) => {
    setWallets((prev) =>
      prev.map((w) =>
        w.id === walletId
          ? {
              ...w,
              balance: {
                ...w.balance,
                available: w.balance.available + amount,
                total: w.balance.total + amount,
              },
              lastActivity: new Date(),
            }
          : w
      )
    );

    const wallet = wallets.find((w) => w.id === walletId);
    if (wallet) {
      const newLog: AdminFundingLog = {
        id: `log-${Date.now()}`,
        parentWalletId: walletId,
        parentName: wallet.parentName,
        amount,
        reason,
        addedBy: 'current-staff',
        addedByName: 'Current User (Staff)',
        reference: `ADM-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${Math.floor(Math.random() * 100).toString().padStart(2, '0')}`,
        createdAt: new Date(),
      };
      setFundingLogs((prev) => [newLog, ...prev]);
    }
  };

  const openAddFundsDialog = (wallet: ParentWallet) => {
    setSelectedWallet(wallet);
    setShowAddFundsDialog(true);
  };

  const getStatusBadge = (status: ParentWallet['status']) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500/10 text-green-600 hover:bg-green-500/20">Active</Badge>;
      case 'suspended':
        return <Badge variant="destructive">Suspended</Badge>;
      case 'inactive':
        return <Badge variant="secondary">Inactive</Badge>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{formatNaira(totalBalance)}</div>
            <p className="text-xs text-muted-foreground">All wallets</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium">Active Wallets</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{activeWallets}</div>
            <p className="text-xs text-muted-foreground">of {wallets.length} total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium">Funding Logs</CardTitle>
            <History className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{fundingLogs.length}</div>
            <p className="text-xs text-muted-foreground">Admin transactions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium">Total Parents</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{wallets.length}</div>
            <p className="text-xs text-muted-foreground">Registered</p>
          </CardContent>
        </Card>
      </div>

      {/* Toggle View */}
      <div className="flex items-center gap-2">
        <Button 
          variant={viewMode === 'wallets' ? 'default' : 'outline'} 
          size="sm"
          onClick={() => setViewMode('wallets')}
        >
          <Wallet className="h-4 w-4 mr-2" />
          Parent Wallets
        </Button>
        <Button 
          variant={viewMode === 'logs' ? 'default' : 'outline'} 
          size="sm"
          onClick={() => setViewMode('logs')}
        >
          <History className="h-4 w-4 mr-2" />
          Funding Logs
        </Button>
      </div>

      {viewMode === 'wallets' ? (
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Parent Wallets</CardTitle>
                <CardDescription>Manage and add funds to parent wallets</CardDescription>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search parents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Parent</TableHead>
                    <TableHead className="hidden md:table-cell">Contact</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                    <TableHead className="hidden sm:table-cell">Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredWallets.map((wallet) => (
                    <TableRow key={wallet.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{wallet.parentName}</p>
                          <p className="text-xs text-muted-foreground md:hidden">{wallet.phone}</p>
                          <p className="text-xs text-muted-foreground">{wallet.childrenCount} child(ren)</p>
                        </div>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <div className="text-sm">
                          <p>{wallet.email}</p>
                          <p className="text-muted-foreground">{wallet.phone}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <p className="font-medium">{formatNaira(wallet.balance.available)}</p>
                        <p className="text-xs text-muted-foreground">Total: {formatNaira(wallet.balance.total)}</p>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">{getStatusBadge(wallet.status)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openAddFundsDialog(wallet)}>
                              <Plus className="h-4 w-4 mr-2" />
                              Add Funds
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <ArrowUpRight className="h-4 w-4 mr-2" />
                              View Transactions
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
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Admin Funding Logs</CardTitle>
            <CardDescription>History of manually added funds by staff</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Parent</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="hidden md:table-cell">Reason</TableHead>
                    <TableHead className="hidden sm:table-cell">Added By</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fundingLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-xs">{log.reference}</TableCell>
                      <TableCell className="font-medium">{log.parentName}</TableCell>
                      <TableCell className="text-right font-medium text-green-600">
                        +{formatNaira(log.amount)}
                      </TableCell>
                      <TableCell className="hidden md:table-cell max-w-[150px] truncate">{log.reason}</TableCell>
                      <TableCell className="hidden sm:table-cell text-muted-foreground text-sm">{log.addedByName}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {formatDate(log.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      <AdminAddFundsDialog
        open={showAddFundsDialog}
        onClose={() => {
          setShowAddFundsDialog(false);
          setSelectedWallet(null);
        }}
        wallet={selectedWallet}
        onAddFunds={handleAddFunds}
      />
    </div>
  );
};
