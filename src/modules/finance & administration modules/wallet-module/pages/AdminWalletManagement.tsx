import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  RefreshCcw,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { mockParentWallets, mockAdminFundingLogs, ParentWallet, AdminFundingLog } from '../data/mockParentWallets';
import { AdminAddFundsDialog } from '../components/AdminAddFundsDialog';
import { formatNaira, formatDate } from '../lib/utils';

const AdminWalletManagement = () => {
  const [wallets, setWallets] = useState<ParentWallet[]>(mockParentWallets);
  const [fundingLogs, setFundingLogs] = useState<AdminFundingLog[]>(mockAdminFundingLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWallet, setSelectedWallet] = useState<ParentWallet | null>(null);
  const [showAddFundsDialog, setShowAddFundsDialog] = useState(false);

  const filteredWallets = wallets.filter(
    (wallet) =>
      wallet.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wallet.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      wallet.phone.includes(searchTerm)
  );

  const totalBalance = wallets.reduce((sum, w) => sum + w.balance.total, 0);
  const activeWallets = wallets.filter((w) => w.status === 'active').length;
  const totalFundedToday = fundingLogs
    .filter((log) => {
      const today = new Date();
      const logDate = new Date(log.createdAt);
      return logDate.toDateString() === today.toDateString();
    })
    .reduce((sum, log) => sum + log.amount, 0);

  const handleAddFunds = (walletId: string, userId: string, amount: number, reason: string) => {
    // Update wallet balance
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

    // Add funding log
    const wallet = wallets.find((w) => w.id === walletId);
    if (wallet) {
      const newLog: AdminFundingLog = {
        id: `log-${Date.now()}`,
        parentWalletId: walletId,
        parentName: wallet.parentName,
        amount,
        reason,
        addedBy: 'current-staff', // In production, this would come from auth
        addedByName: 'Current User (Staff)', // In production, this would come from auth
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
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Wallet className="h-8 w-8 text-primary" />
            Wallet Management
          </h1>
          <p className="text-muted-foreground">Manage parent wallets and add funds manually</p>
        </div>
        <Button variant="outline" onClick={() => window.location.reload()}>
          <RefreshCcw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance (All Wallets)</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNaira(totalBalance)}</div>
            <p className="text-xs text-muted-foreground">Across all parent wallets</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Wallets</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeWallets}</div>
            <p className="text-xs text-muted-foreground">of {wallets.length} total wallets</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Funded Today</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNaira(totalFundedToday)}</div>
            <p className="text-xs text-muted-foreground">Admin-added funds</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Funding Logs</CardTitle>
            <History className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fundingLogs.length}</div>
            <p className="text-xs text-muted-foreground">Total admin transactions</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="wallets" className="space-y-4">
        <TabsList>
          <TabsTrigger value="wallets" className="gap-2">
            <Wallet className="h-4 w-4" />
            Parent Wallets
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-2">
            <History className="h-4 w-4" />
            Funding Logs
          </TabsTrigger>
        </TabsList>

        {/* Wallets Tab */}
        <TabsContent value="wallets" className="space-y-4">
          {/* Search */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* Wallets Table */}
          <Card>
            <CardHeader>
              <CardTitle>Parent Wallets</CardTitle>
              <CardDescription>
                View all parent wallets and manually add funds when needed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Parent</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Children</TableHead>
                      <TableHead className="text-right">Available Balance</TableHead>
                      <TableHead className="text-right">Total Balance</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Activity</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredWallets.map((wallet) => (
                      <TableRow key={wallet.id}>
                        <TableCell className="font-medium">{wallet.parentName}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p>{wallet.email}</p>
                            <p className="text-muted-foreground">{wallet.phone}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p>{wallet.childrenCount} child(ren)</p>
                            <p className="text-muted-foreground text-xs truncate max-w-[150px]">
                              {wallet.children.join(', ')}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatNaira(wallet.balance.available)}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatNaira(wallet.balance.total)}
                        </TableCell>
                        <TableCell>{getStatusBadge(wallet.status)}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {formatDate(wallet.lastActivity)}
                        </TableCell>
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
        </TabsContent>

        {/* Funding Logs Tab */}
        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Admin Funding Logs</CardTitle>
              <CardDescription>
                History of all manually added funds by staff members
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Parent</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Added By</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fundingLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="font-mono text-sm">{log.reference}</TableCell>
                        <TableCell className="font-medium">{log.parentName}</TableCell>
                        <TableCell className="text-right font-medium text-green-600">
                          +{formatNaira(log.amount)}
                        </TableCell>
                        <TableCell className="max-w-[200px] truncate">{log.reason}</TableCell>
                        <TableCell className="text-muted-foreground">{log.addedByName}</TableCell>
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
        </TabsContent>
      </Tabs>

      {/* Add Funds Dialog */}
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

export default AdminWalletManagement;
