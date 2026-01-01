import { useState } from 'react';
import { Users, UserCheck, UserX, AlertTriangle, Lock, Unlock, RotateCw, ShieldCheck, CheckCircle } from 'lucide-react';
import { StatCard } from '../components/StatCard';
import { mockUsers, mockSanctions, mockIPLogs } from '../lib/mockData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const Dashboard = () => {
  const [users, setUsers] = useState(mockUsers);
  const [sanctions, setSanctions] = useState(mockSanctions);

  const activeUsers = users.filter((u) => u.status === 'active').length;
  const suspendedUsers = users.filter((u) => u.status === 'suspended').length;
  const sanctionedUsers = users.filter((u) => u.status === 'sanctioned').length;
  const suspiciousIPs = mockIPLogs.filter((log) => log.status === 'suspicious').length;

  // User Management Functions
  const handleSuspend = (userId: string) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId ? { ...user, status: 'suspended' as const } : user
      )
    );
    toast.success('User account has been suspended');
  };

  const handleReopen = (userId: string) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId ? { ...user, status: 'active' as const } : user
      )
    );
    toast.success('User account has been reopened');
  };

  const handleResetPassword = (userName: string) => {
    toast.success(`Password reset link sent to ${userName}`);
  };

  const getUserStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'destructive' | 'secondary'> = {
      active: 'default',
      suspended: 'destructive',
      sanctioned: 'secondary',
    };
    
    return (
      <Badge variant={variants[status] || 'default'} className="capitalize">
        {status}
      </Badge>
    );
  };

  // Sanctions Functions
  const handleLiftSanction = (sanctionId: string) => {
    setSanctions((prev) => prev.filter((sanction) => sanction.id !== sanctionId));
    toast.success('Sanction has been lifted successfully');
  };

  // IP Tracking Functions
  const getStatusIcon = (status: string) => {
    if (status === 'suspicious') {
      return <AlertTriangle className="w-5 h-5 text-warning" />;
    }
    return <CheckCircle className="w-5 h-5 text-success" />;
  };

  const getIPStatusBadge = (status: string) => {
    if (status === 'suspicious') {
      return (
        <Badge variant="destructive" className="gap-2">
          <AlertTriangle className="w-3 h-3" />
          Suspicious
        </Badge>
      );
    }
    return (
      <Badge variant="default" className="gap-2">
        <CheckCircle className="w-3 h-3" />
        Normal
      </Badge>
    );
  };

  const suspiciousLogs = mockIPLogs.filter((log) => log.status === 'suspicious');
  const normalLogs = mockIPLogs.filter((log) => log.status === 'normal');

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Security Dashboard</h1>
        <p className="text-muted-foreground">Monitor and manage user accounts and security events</p>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-8">
          <TabsTrigger value="overview">Dashboard</TabsTrigger>
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="sanctions">Sanctions</TabsTrigger>
          <TabsTrigger value="ip-tracking">IP Tracking</TabsTrigger>
        </TabsList>

        {/* Dashboard Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard
              title="Total Users"
              value={users.length.toString()}
              icon={Users}
              description="Registered accounts"
              variant="default"
            />
            <StatCard
              title="Active Users"
              value={activeUsers.toString()}
              icon={UserCheck}
              description="Currently active"
              variant="success"
            />
            <StatCard
              title="Suspended Accounts"
              value={suspendedUsers.toString()}
              icon={UserX}
              description="Temporarily disabled"
              variant="destructive"
            />
            <StatCard
              title="Suspicious Activity"
              value={suspiciousIPs.toString()}
              icon={AlertTriangle}
              description="Flagged IP addresses"
              variant="warning"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-4">Recent Sanctions</h2>
              <div className="space-y-3">
                {sanctions.slice(0, 3).map((sanction) => (
                  <div
                    key={sanction.id}
                    className="flex items-center justify-between p-4 bg-secondary rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{sanction.userName}</p>
                      <p className="text-sm text-muted-foreground">{sanction.reason}</p>
                    </div>
                    <span className="px-3 py-1 bg-destructive text-destructive-foreground text-xs font-medium rounded-full">
                      {sanction.suspiciousLogins} attempts
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-4">Recent Suspicious Activity</h2>
              <div className="space-y-3">
                {mockIPLogs
                  .filter((log) => log.status === 'suspicious')
                  .slice(0, 3)
                  .map((log) => (
                    <div
                      key={log.id}
                      className="flex items-center justify-between p-4 bg-secondary rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{log.userName}</p>
                        <p className="text-sm text-muted-foreground">
                          {log.ipAddress} - {log.location}
                        </p>
                      </div>
                      <span className="px-3 py-1 bg-warning text-warning-foreground text-xs font-medium rounded-full">
                        Suspicious
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* User Management Tab */}
        <TabsContent value="users">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">User Management</h2>
            <p className="text-muted-foreground">Manage user accounts and access controls</p>
          </div>

          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{getUserStatusBadge(user.status)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{user.lastLogin}</TableCell>
                    <TableCell className="font-mono text-sm">{user.ipAddress}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {user.status === 'active' || user.status === 'sanctioned' ? (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleSuspend(user.id)}
                            className="gap-2"
                          >
                            <Lock className="w-4 h-4" />
                            Suspend
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleReopen(user.id)}
                            className="gap-2"
                          >
                            <Unlock className="w-4 h-4" />
                            Reopen
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleResetPassword(user.name)}
                          className="gap-2"
                        >
                          <RotateCw className="w-4 h-4" />
                          Reset
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        {/* Sanctions Tab */}
        <TabsContent value="sanctions">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">Sanctions Management</h2>
            <p className="text-muted-foreground">
              Review and manage sanctioned accounts due to suspicious activity
            </p>
          </div>

          {sanctions.length === 0 ? (
            <div className="bg-card rounded-lg border border-border p-12 text-center">
              <ShieldCheck className="w-16 h-16 text-success mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No Active Sanctions</h3>
              <p className="text-muted-foreground">All accounts are in good standing</p>
            </div>
          ) : (
            <div className="bg-card rounded-lg border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Suspicious Logins</TableHead>
                    <TableHead>Date Sanctioned</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sanctions.map((sanction) => (
                    <TableRow key={sanction.id}>
                      <TableCell className="font-medium">{sanction.userName}</TableCell>
                      <TableCell>{sanction.email}</TableCell>
                      <TableCell className="max-w-xs">
                        <span className="text-sm text-muted-foreground">{sanction.reason}</span>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center justify-center px-3 py-1 bg-destructive/10 text-destructive text-sm font-medium rounded-full">
                          {sanction.suspiciousLogins} attempts
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{sanction.date}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleLiftSanction(sanction.id)}
                          className="gap-2"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          Lift Sanction
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* IP Tracking Tab */}
        <TabsContent value="ip-tracking">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">IP Tracking</h2>
            <p className="text-muted-foreground">Monitor login activity and detect suspicious patterns</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-warning/10 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-warning" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">Suspicious Activity</h3>
                  <p className="text-sm text-muted-foreground">Requires attention</p>
                </div>
              </div>
              <div className="text-4xl font-bold text-warning">{suspiciousLogs.length}</div>
            </div>

            <div className="bg-card rounded-lg border border-border p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-success/10 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-success" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground">Normal Activity</h3>
                  <p className="text-sm text-muted-foreground">All clear</p>
                </div>
              </div>
              <div className="text-4xl font-bold text-success">{normalLogs.length}</div>
            </div>
          </div>

          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <div className="p-4 border-b border-border">
              <h3 className="text-lg font-semibold text-foreground">Login History</h3>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>User Name</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockIPLogs
                  .sort((a, b) => {
                    if (a.status === 'suspicious' && b.status !== 'suspicious') return -1;
                    if (a.status !== 'suspicious' && b.status === 'suspicious') return 1;
                    return 0;
                  })
                  .map((log) => (
                    <TableRow
                      key={log.id}
                      className={log.status === 'suspicious' ? 'bg-destructive/5' : ''}
                    >
                      <TableCell>{getStatusIcon(log.status)}</TableCell>
                      <TableCell className="font-medium">{log.userName}</TableCell>
                      <TableCell className="font-mono text-sm">{log.ipAddress}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-sm">{log.location}</span>
                          {log.status === 'suspicious' && getIPStatusBadge(log.status)}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{log.timestamp}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Dashboard;
