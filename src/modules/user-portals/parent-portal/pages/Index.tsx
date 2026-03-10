import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useParentPortal } from '../contexts/ParentPortalContext';
import { StatCard } from '../components/StatCard';
import { ChildCard } from '../components/ChildCard';
import { formatCurrency, formatDate, getFeeStatusColor, getAttendanceStatus, getPriorityColor } from '../lib/utils';
import {
  Users,
  DollarSign,
  Calendar,
  Mail,
  BookOpen,
  TrendingUp,
  Clock,
  MapPin,
  Bell,
  MessageSquare,
  FileText,
  Bus,
  Award,
  CheckCircle2,
  Wallet,
  Target,
  History,
  Settings,
  Plus,
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';

// Wallet components - use original WalletProvider from wallet module
import { WalletProvider, useWallet } from '@/modules/finance & administration modules/wallet-module/contexts/WalletContext';
import { WalletOverview } from '@/modules/finance & administration modules/wallet-module/components/WalletOverview';
import { SavingsGoalCard } from '@/modules/finance & administration modules/wallet-module/components/SavingsGoalCard';
import { TransactionList } from '@/modules/finance & administration modules/wallet-module/components/TransactionList';
import { ChildrenOverview } from '@/modules/finance & administration modules/wallet-module/components/ChildrenOverview';
import { BankAccountsCard } from '@/modules/finance & administration modules/wallet-module/components/BankAccountsCard';
import { AutoSaveSettings } from '@/modules/finance & administration modules/wallet-module/components/AutoSaveSettings';
import { FundWalletDialog } from '@/modules/finance & administration modules/wallet-module/components/FundWalletDialog';
import { WithdrawDialog } from '@/modules/finance & administration modules/wallet-module/components/WithdrawDialog';
import { CreateGoalDialog } from '@/modules/finance & administration modules/wallet-module/components/CreateGoalDialog';
import { ContributeDialog } from '@/modules/finance & administration modules/wallet-module/components/ContributeDialog';
import { PayFeesDialog } from '@/modules/finance & administration modules/wallet-module/components/PayFeesDialog';
import { WalletSavingsGoal } from '@/modules/finance & administration modules/wallet-module/hooks/useWalletDB';
import { formatNaira } from '@/modules/finance & administration modules/wallet-module/lib/utils';

const WalletTabContent = () => {
  const wallet = useWallet();
  const [showFundDialog, setShowFundDialog] = useState(false);
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [showCreateGoalDialog, setShowCreateGoalDialog] = useState(false);
  const [showPayFeesDialog, setShowPayFeesDialog] = useState(false);
  const [contributeGoal, setContributeGoal] = useState<WalletSavingsGoal | null>(null);

  const activeGoals = wallet.savingsGoals.filter(g => g.status === 'active');
  const completedGoals = wallet.savingsGoals.filter(g => g.status === 'completed');

  return (
    <>
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 h-auto p-1">
          <TabsTrigger value="overview" className="gap-1 sm:gap-2 h-9 sm:h-10 text-xs sm:text-sm flex-col sm:flex-row">
            <Wallet className="h-4 w-4 shrink-0" />
            <span className="truncate text-[10px] sm:text-xs">Balance</span>
          </TabsTrigger>
          <TabsTrigger value="savings" className="gap-1 sm:gap-2 h-9 sm:h-10 text-xs sm:text-sm flex-col sm:flex-row">
            <Target className="h-4 w-4 shrink-0" />
            <span className="truncate text-[10px] sm:text-xs">Savings</span>
          </TabsTrigger>
          <TabsTrigger value="transactions" className="gap-1 sm:gap-2 h-9 sm:h-10 text-xs sm:text-sm flex-col sm:flex-row">
            <History className="h-4 w-4 shrink-0" />
            <span className="truncate text-[10px] sm:text-xs">History</span>
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-1 sm:gap-2 h-9 sm:h-10 text-xs sm:text-sm flex-col sm:flex-row">
            <Settings className="h-4 w-4 shrink-0" />
            <span className="truncate text-[10px] sm:text-xs">Settings</span>
          </TabsTrigger>
        </TabsList>

        {/* Wallet Overview */}
        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <WalletOverview
              onFundWallet={() => setShowFundDialog(true)}
              onWithdraw={() => setShowWithdrawDialog(true)}
            />
            <ChildrenOverview onPayFees={() => setShowPayFeesDialog(true)} />
          </div>

          {activeGoals.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Active Savings Goals</h2>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setShowCreateGoalDialog(true)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  New Goal
                </Button>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {activeGoals.slice(0, 3).map(goal => (
                  <SavingsGoalCard
                    key={goal.id}
                    goal={goal}
                    onContribute={(id) => {
                      const g = wallet.savingsGoals.find(sg => sg.id === id);
                      if (g) setContributeGoal(g);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          <TransactionList />
        </TabsContent>

        {/* Savings Goals Tab */}
        <TabsContent value="savings" className="space-y-6 mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Savings Goals</h2>
            <Button onClick={() => setShowCreateGoalDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Goal
            </Button>
          </div>

          {activeGoals.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-medium text-muted-foreground">Active Goals ({activeGoals.length})</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {activeGoals.map(goal => (
                  <SavingsGoalCard
                    key={goal.id}
                    goal={goal}
                    onContribute={(id) => {
                      const g = wallet.savingsGoals.find(sg => sg.id === id);
                      if (g) setContributeGoal(g);
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {completedGoals.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-medium text-muted-foreground">Completed Goals ({completedGoals.length})</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {completedGoals.map(goal => (
                  <SavingsGoalCard
                    key={goal.id}
                    goal={goal}
                    onContribute={() => {}}
                  />
                ))}
              </div>
            </div>
          )}

          {wallet.savingsGoals.length === 0 && (
            <div className="text-center py-12">
              <Target className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="font-medium mb-2">No savings goals yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create a savings goal to start saving for your children's school fees.
              </p>
              <Button onClick={() => setShowCreateGoalDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Goal
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Transactions Tab */}
        <TabsContent value="transactions" className="mt-6">
          <TransactionList />
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6 mt-6">
          <div className="grid gap-6 md:grid-cols-2">
            <BankAccountsCard />
            <AutoSaveSettings />
          </div>
        </TabsContent>
      </Tabs>

      {/* Wallet Dialogs */}
      <FundWalletDialog 
        open={showFundDialog} 
        onClose={() => setShowFundDialog(false)} 
      />
      <WithdrawDialog 
        open={showWithdrawDialog} 
        onClose={() => setShowWithdrawDialog(false)} 
      />
      <CreateGoalDialog 
        open={showCreateGoalDialog} 
        onClose={() => setShowCreateGoalDialog(false)} 
      />
      <ContributeDialog 
        open={!!contributeGoal} 
        onClose={() => setContributeGoal(null)}
        goal={contributeGoal}
      />
      <PayFeesDialog 
        open={showPayFeesDialog} 
        onClose={() => setShowPayFeesDialog(false)} 
      />
    </>
  );
};

interface ParentPortalDashboardProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

const ParentPortalDashboard = ({ activeTab: externalTab, onTabChange }: ParentPortalDashboardProps = {}) => {
  const {
    children,
    dashboardStats,
    academicPerformance,
    attendanceSummary,
    feeRecords,
    announcements,
    teacherMessages,
    eventCalendar,
    transportInfo,
    getAcademicPerformance,
    getAttendanceSummary,
    getFeeRecords,
    getTransportInfo,
  } = useParentPortal();

  // Initialize parent wallet with unique parent ID
  const parentId = 'parent-001'; // In production, this would come from auth context
  const walletChildren = children.map(c => ({
    id: c.id,
    name: c.name,
    class: c.class,
    admissionNumber: c.studentId,
    termFee: 150000,
    outstandingBalance: getFeeRecords(c.studentId).reduce((sum, fee) => sum + fee.balance, 0),
  }));

  const [selectedChild, setSelectedChild] = useState<string | null>(null);
  const [internalTab, setInternalTab] = useState('overview');
  
  // Use external tab if provided (from sidebar), otherwise use internal state
  const activeTab = externalTab || internalTab;
  const setActiveTab = onTabChange || setInternalTab;

  const handleViewChildDetails = (childId: string) => {
    setSelectedChild(childId);
    setActiveTab('children');
  };

  const unreadMessages = teacherMessages.filter(msg => !msg.read).length;

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Parent Portal</h1>
          <p className="text-muted-foreground">Welcome back! Monitor your children's progress</p>
        </div>
        <Button>
          <Bell className="w-4 h-4 mr-2" />
          Notifications
          {unreadMessages > 0 && (
            <Badge variant="destructive" className="ml-2">{unreadMessages}</Badge>
          )}
        </Button>
      </div>

      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Children"
          value={dashboardStats.totalChildren}
          icon={Users}
          description="Enrolled students"
        />
        <StatCard
          title="Pending Fees"
          value={formatCurrency(dashboardStats.pendingFees)}
          icon={DollarSign}
          description="Outstanding balance"
        />
        <StatCard
          title="Upcoming Events"
          value={dashboardStats.upcomingEvents}
          icon={Calendar}
          description="This month"
        />
        <StatCard
          title="Unread Messages"
          value={unreadMessages}
          icon={Mail}
          description="From teachers"
        />
        <Card 
          className="hover:shadow-md transition-shadow cursor-pointer border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10"
          onClick={() => setActiveTab('wallet')}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wallet Balance</CardTitle>
            <Wallet className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {parentId ? 'View Balance' : 'Access Wallet'}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Click to manage</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="children">Children</TabsTrigger>
          <TabsTrigger value="academic">Academic</TabsTrigger>
          <TabsTrigger value="fees">Fees</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="events">Events</TabsTrigger>
          <TabsTrigger value="wallet">
            <Wallet className="h-4 w-4 mr-1" />
            Wallet
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Recent Announcements */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Recent Announcements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-4">
                    {announcements.slice(0, 5).map((announcement) => (
                      <div key={announcement.id} className="space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold">{announcement.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{announcement.message}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline">{announcement.type}</Badge>
                              <span className={`text-xs ${getPriorityColor(announcement.priority)}`}>
                                {announcement.priority} Priority
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {formatDate(announcement.date)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Separator />
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Children Performance Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {children.map((child) => {
                    const performance = getAcademicPerformance(child.studentId);
                    const attendance = getAttendanceSummary(child.studentId);
                    return (
                      <div key={child.id} className="p-4 border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold">{child.name}</h4>
                            <p className="text-sm text-muted-foreground">{child.class} - {child.section}</p>
                          </div>
                          <Badge>{child.studentId}</Badge>
                        </div>
                        {performance && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Average:</span>
                            <span className="font-semibold text-lg">{performance.overallAverage}%</span>
                          </div>
                        )}
                        {performance && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Position:</span>
                            <span className="font-medium">{performance.position} of {performance.totalStudents}</span>
                          </div>
                        )}
                        {attendance && (
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Attendance:</span>
                            <span className={`font-medium ${getAttendanceStatus(attendance.percentage).color}`}>
                              {attendance.percentage}%
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Events */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Upcoming Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {eventCalendar.slice(0, 4).map((event) => (
                  <div key={event.id} className="flex items-start gap-4 p-3 border rounded-lg">
                    <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex flex-col items-center justify-center">
                      <span className="text-xs font-medium text-primary">
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                      <span className="text-lg font-bold text-primary">
                        {new Date(event.date).getDate()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">{event.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {event.time}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {event.location}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge variant={event.mandatory ? 'default' : 'secondary'}>
                            {event.mandatory ? 'Mandatory' : 'Optional'}
                          </Badge>
                          <Badge variant="outline">{event.type}</Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Children Tab */}
        <TabsContent value="children" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {children.map((child) => (
              <ChildCard
                key={child.id}
                child={child}
                onViewDetails={handleViewChildDetails}
              />
            ))}
          </div>
        </TabsContent>

        {/* Academic Performance Tab */}
        <TabsContent value="academic" className="space-y-4">
          {children.map((child) => {
            const performance = getAcademicPerformance(child.studentId);
            if (!performance) return null;

            return (
              <Card key={child.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{child.name} - Academic Performance</CardTitle>
                      <CardDescription>{child.class} {child.section} - {performance.term}</CardDescription>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{performance.overallAverage}%</div>
                      <p className="text-sm text-muted-foreground">
                        Position: {performance.position} / {performance.totalStudents}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {performance.subjects.map((subject, index) => (
                        <div key={index} className="p-4 border rounded-lg space-y-2">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold">{subject.subject}</h4>
                            <Badge variant={subject.grade === 'A' ? 'default' : 'secondary'}>
                              {subject.grade}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-4 gap-2 text-sm">
                            <div>
                              <p className="text-muted-foreground">CA1</p>
                              <p className="font-medium">{subject.ca1}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">CA2</p>
                              <p className="font-medium">{subject.ca2}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Exam</p>
                              <p className="font-medium">{subject.exam}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Total</p>
                              <p className="font-bold">{subject.total}</p>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground">{subject.remark}</p>
                        </div>
                      ))}
                    </div>
                    <div className="p-4 bg-muted rounded-lg">
                      <h4 className="font-semibold mb-2">Teacher's Remarks</h4>
                      <p className="text-sm">{performance.remarks}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* Fees Tab */}
        <TabsContent value="fees" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Fee Records
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {children.map((child) => {
                  const fees = getFeeRecords(child.studentId);
                  return (
                    <div key={child.id} className="space-y-3">
                      <h3 className="font-semibold text-lg">{child.name}</h3>
                      <div className="grid grid-cols-1 gap-3">
                        {fees.map((fee) => (
                          <div key={fee.id} className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between mb-3">
                              <div>
                                <h4 className="font-semibold">{fee.feeType}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {fee.term} - {fee.academicYear}
                                </p>
                              </div>
                              <Badge className={getFeeStatusColor(fee.status)}>
                                {fee.status}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground">Amount</p>
                                <p className="font-semibold">{formatCurrency(fee.amount)}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Paid</p>
                                <p className="font-semibold text-green-600">{formatCurrency(fee.paid)}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Balance</p>
                                <p className="font-semibold text-red-600">{formatCurrency(fee.balance)}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Due Date</p>
                                <p className="font-medium">{formatDate(fee.dueDate)}</p>
                              </div>
                            </div>
                            {fee.balance > 0 && (
                              <Button className="w-full mt-3" size="sm">
                                Pay Now
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                      <Separator className="my-4" />
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-4">
          {children.map((child) => {
            const attendance = getAttendanceSummary(child.studentId);
            if (!attendance) return null;

            const attendanceStatus = getAttendanceStatus(attendance.percentage);

            return (
              <Card key={child.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{child.name} - Attendance Record</CardTitle>
                      <CardDescription>{child.class} {child.section}</CardDescription>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold ${attendanceStatus.color}`}>
                        {attendance.percentage}%
                      </div>
                      <p className={`text-sm ${attendanceStatus.color}`}>
                        {attendanceStatus.status}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="p-4 bg-muted rounded-lg text-center">
                      <p className="text-muted-foreground text-sm">Total Days</p>
                      <p className="text-2xl font-bold mt-1">{attendance.totalDays}</p>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg text-center">
                      <p className="text-green-700 text-sm">Present</p>
                      <p className="text-2xl font-bold text-green-700 mt-1">{attendance.present}</p>
                    </div>
                    <div className="p-4 bg-red-50 rounded-lg text-center">
                      <p className="text-red-700 text-sm">Absent</p>
                      <p className="text-2xl font-bold text-red-700 mt-1">{attendance.absent}</p>
                    </div>
                    <div className="p-4 bg-yellow-50 rounded-lg text-center">
                      <p className="text-yellow-700 text-sm">Late</p>
                      <p className="text-2xl font-bold text-yellow-700 mt-1">{attendance.late}</p>
                    </div>
                    <div className="p-4 bg-blue-50 rounded-lg text-center">
                      <p className="text-blue-700 text-sm">Excused</p>
                      <p className="text-2xl font-bold text-blue-700 mt-1">{attendance.excused}</p>
                    </div>
                  </div>
                  
                  {/* Transport Info */}
                  {(() => {
                    const transport = getTransportInfo(child.studentId);
                    if (!transport) return null;
                    
                    return (
                      <div className="mt-6">
                        <h4 className="font-semibold mb-3 flex items-center gap-2">
                          <Bus className="w-4 h-4" />
                          Transport Information
                        </h4>
                        <div className="p-4 border rounded-lg space-y-2">
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Route</p>
                              <p className="font-medium">{transport.routeName}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Route Number</p>
                              <p className="font-medium">{transport.routeNumber}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Pickup Point</p>
                              <p className="font-medium">{transport.pickupPoint}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Pickup Time</p>
                              <p className="font-medium">{transport.pickupTime}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Driver</p>
                              <p className="font-medium">{transport.driverName}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Contact</p>
                              <p className="font-medium">{transport.driverPhone}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            );
          })}
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Messages from Teachers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <div className="space-y-3">
                  {teacherMessages.map((message) => {
                    const child = children.find(c => c.studentId === message.studentId);
                    return (
                      <div key={message.id} className={`p-4 border rounded-lg ${!message.read ? 'bg-blue-50 border-blue-200' : ''}`}>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold">{message.teacherName}</h4>
                              <Badge variant="outline">{message.subject}</Badge>
                              {!message.read && <Badge variant="default">New</Badge>}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Student: {child?.name} ({child?.class})
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`text-xs ${getPriorityColor(message.priority)}`}>
                              {message.priority}
                            </span>
                            <p className="text-xs text-muted-foreground mt-1">
                              {formatDate(message.date)}
                            </p>
                          </div>
                        </div>
                        <p className="text-sm mt-2">{message.message}</p>
                        {!message.read && (
                          <Button variant="outline" size="sm" className="mt-3">
                            <CheckCircle2 className="w-3 h-3 mr-2" />
                            Mark as Read
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Events Tab */}
        <TabsContent value="events" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                School Events Calendar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {eventCalendar.map((event) => (
                  <div key={event.id} className="flex items-start gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex-shrink-0 w-16 h-16 bg-primary/10 rounded-lg flex flex-col items-center justify-center">
                      <span className="text-xs font-medium text-primary">
                        {new Date(event.date).toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                      <span className="text-2xl font-bold text-primary">
                        {new Date(event.date).getDate()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-lg">{event.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Badge variant={event.mandatory ? 'default' : 'secondary'}>
                            {event.mandatory ? 'Mandatory' : 'Optional'}
                          </Badge>
                          <Badge variant="outline">{event.type}</Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-3">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {event.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {event.location}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Wallet Tab - Full Integration */}
        <TabsContent value="wallet" className="space-y-6">
          <WalletProvider>
            <WalletTabContent />
          </WalletProvider>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ParentPortalDashboard;
