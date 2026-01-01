import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency, getCurrencySymbol } from '@/lib/currency';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  Users,
  GraduationCap,
  DollarSign,
  Shield,
  Activity,
  Package,
  AlertTriangle,
  Download,
} from 'lucide-react';
import { ExportAnalyticsDialog } from '@/components/ExportAnalyticsDialog';
import { RealtimeControls } from '@/components/RealtimeControls';
import { useRealtimeAnalytics } from '@/hooks/useRealtimeAnalytics';

const COLORS = {
  primary: 'hsl(var(--primary))',
  secondary: 'hsl(var(--secondary))',
  accent: 'hsl(var(--accent))',
  success: 'hsl(142, 76%, 36%)',
  warning: 'hsl(38, 92%, 50%)',
  danger: 'hsl(0, 84%, 60%)',
  info: 'hsl(199, 89%, 48%)',
  muted: 'hsl(var(--muted))',
};

const CHART_COLORS = [
  COLORS.primary,
  COLORS.secondary,
  COLORS.accent,
  COLORS.success,
  COLORS.warning,
  COLORS.danger,
  COLORS.info,
];

const Analytics = () => {
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [realtimeEnabled, setRealtimeEnabled] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(10000); // 10 seconds

  const { analytics, lastUpdate, isUpdating, refresh } = useRealtimeAnalytics({
    enabled: realtimeEnabled,
    interval: refreshInterval,
  });

  const overviewStats = [
    {
      title: 'Total Students',
      value: analytics.overview.totalStudents.toLocaleString(),
      icon: Users,
      color: COLORS.primary,
      trend: '+12%',
    },
    {
      title: 'Total Staff',
      value: analytics.overview.totalStaff.toLocaleString(),
      icon: GraduationCap,
      color: COLORS.secondary,
      trend: '+3%',
    },
    {
      title: 'Total Revenue',
      value: formatCurrency(analytics.overview.totalRevenue),
      icon: DollarSign,
      color: COLORS.success,
      trend: '+18%',
    },
    {
      title: 'Security Incidents',
      value: analytics.overview.securityIncidents.toLocaleString(),
      icon: Shield,
      color: analytics.overview.securityIncidents > 10 ? COLORS.danger : COLORS.success,
      trend: '-24%',
    },
  ];

  return (
    <div className="min-h-screen bg-background p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-foreground">System Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive insights across all modules and departments
          </p>
        </div>
        <Button onClick={() => setExportDialogOpen(true)} className="gap-2 self-start sm:self-auto">
          <Download className="h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Real-time Controls */}
      <RealtimeControls
        enabled={realtimeEnabled}
        onEnabledChange={setRealtimeEnabled}
        interval={refreshInterval}
        onIntervalChange={setRefreshInterval}
        lastUpdate={lastUpdate}
        isUpdating={isUpdating}
        onRefresh={refresh}
      />

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {overviewStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  <span style={{ color: stat.color }}>{stat.trend}</span> from last month
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Detailed Analytics Tabs */}
      <Tabs defaultValue="students" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-6">
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="academic">Academic</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="operations">Operations</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
        </TabsList>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Attendance Trend */}
            <Card>
              <CardHeader>
                <CardTitle>Attendance Trend</CardTitle>
                <CardDescription>Monthly attendance rates across all students</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics.students.attendanceTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Line type="monotone" dataKey="rate" stroke={COLORS.primary} strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Performance Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Distribution</CardTitle>
                <CardDescription>Student grades across all subjects</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics.students.performanceDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ grade, percent }) => `${grade}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill={COLORS.primary}
                      dataKey="count"
                      nameKey="grade"
                    >
                      {analytics.students.performanceDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Payment Status */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Status</CardTitle>
                <CardDescription>Fee collection overview</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.students.paymentStatus}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis dataKey="status" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Bar dataKey="percentage" fill={COLORS.accent} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Key Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Student Metrics</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Enrolled</span>
                  <span className="text-2xl font-bold">{analytics.students.totalEnrolled}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Average Attendance</span>
                  <span className="text-2xl font-bold">{analytics.students.averageAttendance}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Payment Completion</span>
                  <span className="text-2xl font-bold">
                    {analytics.students.paymentStatus.find(p => p.status === 'Paid')?.percentage || 0}%
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Financial Tab */}
        <TabsContent value="financial" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Revenue */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Revenue</CardTitle>
                <CardDescription>Revenue trends over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analytics.financial.monthlyRevenue}>
                    <defs>
                      <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.8} />
                        <stop offset="95%" stopColor={COLORS.success} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke={COLORS.success}
                      fillOpacity={1}
                      fill="url(#colorAmount)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Payment Collection */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Collection</CardTitle>
                <CardDescription>Collected vs Pending payments</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.financial.paymentCollection}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="collected" fill={COLORS.success} name="Collected" />
                    <Bar dataKey="pending" fill={COLORS.warning} name="Pending" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Top Selling Products */}
            <Card>
              <CardHeader>
                <CardTitle>Top Selling Products</CardTitle>
                <CardDescription>School shop revenue leaders</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.financial.topSellingProducts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                    <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" width={150} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Bar dataKey="revenue" fill={COLORS.primary} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Financial Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Financial Summary</CardTitle>
                <CardDescription>Revenue breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Revenue</span>
                  <span className="text-2xl font-bold">
                    {formatCurrency(analytics.financial.totalRevenue)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Tuition Fees</span>
                  <span className="text-2xl font-bold">
                    {formatCurrency(analytics.financial.tuitionRevenue)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Shop Revenue</span>
                  <span className="text-2xl font-bold">
                    {formatCurrency(analytics.financial.shopRevenue)}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Academic Tab */}
        <TabsContent value="academic" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Class Performance */}
            <Card>
              <CardHeader>
                <CardTitle>Class Performance</CardTitle>
                <CardDescription>Average grades and attendance by class</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.academic.classPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis dataKey="className" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="attendance" fill={COLORS.primary} name="Attendance %" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Subject Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Subject Enrollment</CardTitle>
                <CardDescription>Student distribution across subjects</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.academic.subjectDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis dataKey="subject" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Bar dataKey="students" fill={COLORS.accent} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Academic Metrics */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Academic Metrics</CardTitle>
                <CardDescription>Key academic statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="text-center space-y-2">
                    <GraduationCap className="h-8 w-8 mx-auto text-primary" />
                    <div className="text-2xl font-bold">{analytics.academic.totalCourses}</div>
                    <div className="text-sm text-muted-foreground">Total Courses</div>
                  </div>
                  <div className="text-center space-y-2">
                    <Users className="h-8 w-8 mx-auto text-secondary" />
                    <div className="text-2xl font-bold">{analytics.academic.totalInstructors}</div>
                    <div className="text-sm text-muted-foreground">Instructors</div>
                  </div>
                  <div className="text-center space-y-2">
                    <Activity className="h-8 w-8 mx-auto text-accent" />
                    <div className="text-2xl font-bold">{analytics.academic.totalLessons}</div>
                    <div className="text-sm text-muted-foreground">Total Lessons</div>
                  </div>
                  <div className="text-center space-y-2">
                    <TrendingUp className="h-8 w-8 mx-auto text-success" style={{ color: COLORS.success }} />
                    <div className="text-2xl font-bold">{analytics.overview.totalClasses}</div>
                    <div className="text-sm text-muted-foreground">Active Classes</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Status */}
            <Card>
              <CardHeader>
                <CardTitle>User Status Distribution</CardTitle>
                <CardDescription>Current status of all system users</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics.security.userStatus}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ status, count }) => `${status}: ${count}`}
                      outerRadius={80}
                      fill={COLORS.primary}
                      dataKey="count"
                      nameKey="status"
                    >
                      {analytics.security.userStatus.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={
                            entry.status === 'Active'
                              ? COLORS.success
                              : entry.status === 'Suspended'
                                ? COLORS.warning
                                : COLORS.danger
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Security Events */}
            <Card>
              <CardHeader>
                <CardTitle>Security Events</CardTitle>
                <CardDescription>Security incidents over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics.security.securityEvents}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Line type="monotone" dataKey="incidents" stroke={COLORS.danger} strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Security Metrics */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Security Overview</CardTitle>
                <CardDescription>Real-time security statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                  <div className="text-center space-y-2">
                    <Users className="h-8 w-8 mx-auto text-muted-foreground" />
                    <div className="text-2xl font-bold">{analytics.security.totalUsers}</div>
                    <div className="text-sm text-muted-foreground">Total Users</div>
                  </div>
                  <div className="text-center space-y-2">
                    <Shield className="h-8 w-8 mx-auto" style={{ color: COLORS.success }} />
                    <div className="text-2xl font-bold">{analytics.security.activeUsers}</div>
                    <div className="text-sm text-muted-foreground">Active</div>
                  </div>
                  <div className="text-center space-y-2">
                    <AlertTriangle className="h-8 w-8 mx-auto" style={{ color: COLORS.warning }} />
                    <div className="text-2xl font-bold">{analytics.security.suspendedUsers}</div>
                    <div className="text-sm text-muted-foreground">Suspended</div>
                  </div>
                  <div className="text-center space-y-2">
                    <AlertTriangle className="h-8 w-8 mx-auto" style={{ color: COLORS.danger }} />
                    <div className="text-2xl font-bold">{analytics.security.sanctionedUsers}</div>
                    <div className="text-sm text-muted-foreground">Sanctioned</div>
                  </div>
                  <div className="text-center space-y-2">
                    <Shield className="h-8 w-8 mx-auto" style={{ color: COLORS.danger }} />
                    <div className="text-2xl font-bold">{analytics.security.suspiciousLogins}</div>
                    <div className="text-sm text-muted-foreground">Suspicious Logins</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Operations Tab */}
        <TabsContent value="operations" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* System Usage */}
            <Card>
              <CardHeader>
                <CardTitle>System Usage Pattern</CardTitle>
                <CardDescription>Activity by time of day</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analytics.operations.systemUsage}>
                    <defs>
                      <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.8} />
                        <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis dataKey="hour" stroke="hsl(var(--muted-foreground))" />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="activities"
                      stroke={COLORS.primary}
                      fillOpacity={1}
                      fill="url(#colorActivity)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Staff Productivity */}
            <Card>
              <CardHeader>
                <CardTitle>Staff Productivity</CardTitle>
                <CardDescription>Most active staff members</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.operations.staffProductivity} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" />
                    <YAxis dataKey="staff" type="category" stroke="hsl(var(--muted-foreground))" width={120} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Bar dataKey="actions" fill={COLORS.accent} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Operations Metrics */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Operations Summary</CardTitle>
                <CardDescription>System activity overview</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-around items-center">
                  <div className="text-center space-y-2">
                    <Activity className="h-10 w-10 mx-auto text-primary" />
                    <div className="text-3xl font-bold">{analytics.operations.recentActivities}</div>
                    <div className="text-sm text-muted-foreground">Recent Activities</div>
                  </div>
                  <div className="text-center space-y-2">
                    <TrendingUp className="h-10 w-10 mx-auto text-success" style={{ color: COLORS.success }} />
                    <div className="text-3xl font-bold">
                      {analytics.operations.staffProductivity.reduce((sum, s) => sum + s.actions, 0)}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Staff Actions</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Inventory Tab */}
        <TabsContent value="inventory" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Inventory by Category</CardTitle>
                <CardDescription>Value distribution across categories</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analytics.inventory.categoryDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ category, value }) => `${category}: ${formatCurrency(value)}`}
                      outerRadius={80}
                      fill={COLORS.primary}
                      dataKey="value"
                      nameKey="category"
                    >
                      {analytics.inventory.categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Stock Levels */}
            <Card>
              <CardHeader>
                <CardTitle>Stock Levels</CardTitle>
                <CardDescription>Current vs reorder levels</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.inventory.stockLevels}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.muted} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" angle={-45} textAnchor="end" height={100} />
                    <YAxis stroke="hsl(var(--muted-foreground))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="current" fill={COLORS.primary} name="Current Stock" />
                    <Bar dataKey="reorderLevel" fill={COLORS.warning} name="Reorder Level" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Inventory Summary */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Inventory Overview</CardTitle>
                <CardDescription>Key inventory metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center space-y-2">
                    <Package className="h-10 w-10 mx-auto text-primary" />
                    <div className="text-3xl font-bold">{analytics.inventory.totalProducts}</div>
                    <div className="text-sm text-muted-foreground">Total Products</div>
                  </div>
                  <div className="text-center space-y-2">
                    <AlertTriangle className="h-10 w-10 mx-auto" style={{ color: COLORS.warning }} />
                    <div className="text-3xl font-bold">{analytics.inventory.lowStockItems}</div>
                    <div className="text-sm text-muted-foreground">Low Stock Items</div>
                  </div>
                  <div className="text-center space-y-2">
                    <DollarSign className="h-10 w-10 mx-auto" style={{ color: COLORS.success }} />
                    <div className="text-3xl font-bold">
                      {formatCurrency(analytics.inventory.totalInventoryValue)}
                    </div>
                    <div className="text-sm text-muted-foreground">Total Inventory Value</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <ExportAnalyticsDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        analyticsData={analytics}
      />
    </div>
  );
};

export default Analytics;
