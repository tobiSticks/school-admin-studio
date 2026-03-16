import { useState } from 'react';
import { usePrincipalPortal } from '../contexts/PrincipalPortalContext';
import { StatCard } from '../components/StatCard';
import { ApprovalCard } from '../components/ApprovalCard';
import { StaffPerformanceCard } from '../components/StaffPerformanceCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Users,
  GraduationCap,
  Building2,
  FileCheck,
  Crown,
  Award,
  Calendar,
  Bell,
  DollarSign,
  BarChart3,
  Clock,
  BookOpen,
  FileText,
  Download,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { formatCurrency, formatPercentage, getEventTypeColor, getEventStatusColor, formatDate } from '../lib/utils';
import { PortalChatTab } from '@/modules/user-portals/shared/components/PortalChatTab';

interface PrincipalPortalDashboardProps {
  externalActiveTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function PrincipalPortalDashboard({ externalActiveTab, onTabChange }: PrincipalPortalDashboardProps) {
  const { stats, overview, staffPerformance, departments, pendingApprovals, events, academicRecords, financeRecords, reports } = usePrincipalPortal();
  const [internalActiveTab, setInternalActiveTab] = useState('overview');
  
  const activeTab = externalActiveTab ?? internalActiveTab;
  const handleTabChange = (tab: string) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setInternalActiveTab(tab);
    }
  };

  const highPriorityApprovals = pendingApprovals.filter(a => a.priority === 'high');
  const upcomingEvents = events.filter(e => e.status === 'upcoming');
  const topPerformers = staffPerformance.filter(s => s.rating >= 4.5);
  const readyReports = reports.filter(r => r.status === 'ready');

  const getFinanceStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'over-budget': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'under-budget': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getReportTypeColor = (type: string) => {
    switch (type) {
      case 'academic': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'financial': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'staff': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
      case 'administrative': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getReportStatusIcon = (status: string) => {
    switch (status) {
      case 'ready': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'generating': return <Loader2 className="h-4 w-4 text-primary animate-spin" />;
      default: return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-primary to-accent rounded-lg">
                <Crown className="h-7 w-7 text-primary-foreground" />
              </div>
              Principal Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">School management and oversight</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Bell className="w-4 h-4 mr-2" />
              Notifications
              {highPriorityApprovals.length > 0 && (
                <Badge variant="destructive" className="ml-2">{highPriorityApprovals.length}</Badge>
              )}
            </Button>
            <Button onClick={() => handleTabChange('reports')}>
              <FileCheck className="mr-2 h-4 w-4" />
              Generate Report
            </Button>
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <StatCard
            title="Total Students"
            value={stats.totalStudents.toLocaleString()}
            icon={Users}
            description="Enrolled students"
            variant="primary"
            onClick={() => handleTabChange('overview')}
          />
          <StatCard
            title="Total Staff"
            value={stats.totalStaff}
            icon={GraduationCap}
            description="Active staff members"
            onClick={() => handleTabChange('staff')}
          />
          <StatCard
            title="Active Classes"
            value={stats.activeClasses}
            icon={Building2}
            description="Running classes"
            onClick={() => handleTabChange('departments')}
          />
          <StatCard
            title="Academic Avg"
            value={`${stats.academicAverage}%`}
            icon={BookOpen}
            description="School average"
            onClick={() => handleTabChange('academic')}
          />
          <StatCard
            title="Revenue"
            value={formatCurrency(stats.totalRevenue)}
            icon={DollarSign}
            description="Total collected"
            onClick={() => handleTabChange('finance')}
          />
          <StatCard
            title="Pending Approvals"
            value={stats.pendingApprovals}
            icon={FileCheck}
            description="Require action"
            variant={stats.pendingApprovals > 10 ? 'danger' : stats.pendingApprovals > 5 ? 'warning' : 'default'}
            onClick={() => handleTabChange('approvals')}
          />
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
          {!externalActiveTab && (
            <TabsList className="grid w-full grid-cols-9">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="staff">Staff</TabsTrigger>
              <TabsTrigger value="departments">Departments</TabsTrigger>
              <TabsTrigger value="academic">Academic</TabsTrigger>
              <TabsTrigger value="approvals">Approvals</TabsTrigger>
              <TabsTrigger value="finance">Finance</TabsTrigger>
              <TabsTrigger value="events">Events</TabsTrigger>
              <TabsTrigger value="messages">Messages</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
          )}

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* School Performance Overview */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    School Performance Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Academic Performance</span>
                        <span className="font-semibold">{formatPercentage(overview.academicPerformance)}</span>
                      </div>
                      <Progress value={overview.academicPerformance} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Attendance Rate</span>
                        <span className="font-semibold">{formatPercentage(overview.attendanceRate)}</span>
                      </div>
                      <Progress value={overview.attendanceRate} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Staff Utilization</span>
                        <span className="font-semibold">{formatPercentage(overview.staffUtilization)}</span>
                      </div>
                      <Progress value={overview.staffUtilization} className="h-2" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Financial Health</span>
                        <span className="font-semibold">{formatPercentage(overview.financialHealth)}</span>
                      </div>
                      <Progress value={overview.financialHealth} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[280px]">
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <FileCheck className="w-4 h-4 text-red-500" />
                          High Priority Approvals ({highPriorityApprovals.length})
                        </h4>
                        {highPriorityApprovals.slice(0, 2).map((approval) => (
                          <ApprovalCard key={approval.id} approval={approval} compact />
                        ))}
                        {highPriorityApprovals.length > 2 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-full mt-2"
                            onClick={() => handleTabChange('approvals')}
                          >
                            View All ({highPriorityApprovals.length})
                          </Button>
                        )}
                      </div>
                      <Separator />
                      <div>
                        <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-primary" />
                          Upcoming Events ({upcomingEvents.length})
                        </h4>
                        {upcomingEvents.slice(0, 2).map((event) => (
                          <div key={event.id} className="flex items-center justify-between p-2 border rounded-lg mb-2">
                            <div>
                              <p className="font-medium text-sm">{event.title}</p>
                              <p className="text-xs text-muted-foreground">{event.date}</p>
                            </div>
                            <Badge className={getEventTypeColor(event.type)} variant="secondary">
                              {event.type}
                            </Badge>
                          </div>
                        ))}
                        {upcomingEvents.length > 2 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="w-full mt-2"
                            onClick={() => handleTabChange('events')}
                          >
                            View All ({upcomingEvents.length})
                          </Button>
                        )}
                      </div>
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>

            {/* Department Performance Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Department Performance Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {departments.map((dept) => (
                    <div key={dept.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">{dept.name}</h4>
                        <Badge variant="outline">{dept.totalStaff} Staff</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">HOD: {dept.hod}</p>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Performance</span>
                          <span className="font-semibold">{formatPercentage(dept.performance)}</span>
                        </div>
                        <Progress value={dept.performance} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Staff Performance Tab */}
          <TabsContent value="staff" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold">Staff Performance</h2>
                <p className="text-sm text-muted-foreground">Performance ratings and metrics for all staff</p>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">
                  <Award className="w-3 h-3 mr-1" />
                  Top Performers: {topPerformers.length}
                </Badge>
                <Badge variant="outline">
                  Total Staff: {staffPerformance.length}
                </Badge>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {staffPerformance.map((staff) => (
                <StaffPerformanceCard key={staff.id} staff={staff} />
              ))}
            </div>
          </TabsContent>

          {/* Departments Tab */}
          <TabsContent value="departments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Department Summary</CardTitle>
                <CardDescription>Overview of all academic departments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {departments.map((dept) => (
                    <div key={dept.id} className="p-4 border rounded-lg space-y-2 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg">{dept.name}</h4>
                        <Badge variant="secondary">{dept.totalStaff} Staff</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">HOD: {dept.hod}</p>
                      <div className="grid grid-cols-3 gap-4 mt-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Students</p>
                          <p className="font-semibold text-lg">{dept.totalStudents}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Performance</p>
                          <p className="font-semibold text-lg">{formatPercentage(dept.performance)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Budget</p>
                          <p className="font-semibold text-lg">{formatCurrency(dept.budget)}</p>
                        </div>
                      </div>
                      <div className="pt-2">
                        <Progress value={dept.performance} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Academic Tab */}
          <TabsContent value="academic" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold">Academic Performance</h2>
                <p className="text-sm text-muted-foreground">Term-wise academic records and trends</p>
              </div>
              <Badge variant="secondary">
                <BookOpen className="w-3 h-3 mr-1" />
                Current Average: {stats.academicAverage}%
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {academicRecords.map((record) => (
                <Card key={record.id}>
                  <CardHeader>
                    <CardTitle className="text-lg">{record.term}</CardTitle>
                    <CardDescription>{record.year}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Average Score</p>
                        <p className="text-2xl font-bold">{record.averageScore}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Pass Rate</p>
                        <p className="text-2xl font-bold text-green-600">{record.passRate}%</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Top Department</p>
                      <Badge variant="outline">{record.topDepartment}</Badge>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-2">Key Improvements</p>
                      <ul className="space-y-1">
                        {record.improvements.map((improvement, idx) => (
                          <li key={idx} className="text-sm flex items-start gap-2">
                            <TrendingUp className="w-3 h-3 text-green-500 mt-1 shrink-0" />
                            {improvement}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Approvals Tab */}
          <TabsContent value="approvals" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold">Pending Approvals</h2>
                <p className="text-sm text-muted-foreground">Items requiring your attention</p>
              </div>
              <div className="flex gap-2">
                <Badge variant="destructive">
                  High Priority: {highPriorityApprovals.length}
                </Badge>
                <Badge variant="outline">
                  Total: {pendingApprovals.length}
                </Badge>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingApprovals.map((approval) => (
                <ApprovalCard key={approval.id} approval={approval} />
              ))}
            </div>
          </TabsContent>

          {/* Finance Tab */}
          <TabsContent value="finance" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold">Financial Overview</h2>
                <p className="text-sm text-muted-foreground">Budget tracking and expenditure</p>
              </div>
              <Badge variant="secondary">
                <DollarSign className="w-3 h-3 mr-1" />
                Total Revenue: {formatCurrency(stats.totalRevenue)}
              </Badge>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Budget Allocation & Spending</CardTitle>
                <CardDescription>Track budget utilization across categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {financeRecords.map((record) => (
                    <div key={record.id} className="p-4 border rounded-lg space-y-3 hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold">{record.category}</h4>
                        <Badge className={getFinanceStatusColor(record.status)}>
                          {record.status.replace('-', ' ')}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Budgeted</p>
                          <p className="font-semibold">{formatCurrency(record.budgeted)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Spent</p>
                          <p className="font-semibold">{formatCurrency(record.spent)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Remaining</p>
                          <p className={`font-semibold ${record.remaining < 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {formatCurrency(Math.abs(record.remaining))}
                            {record.remaining < 0 && ' over'}
                          </p>
                        </div>
                      </div>
                      <Progress 
                        value={Math.min((record.spent / record.budgeted) * 100, 100)} 
                        className={`h-2 ${record.status === 'over-budget' ? '[&>div]:bg-red-500' : ''}`}
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  School Events
                </CardTitle>
                <CardDescription>Upcoming and ongoing events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {events.map((event) => (
                    <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div>
                        <h4 className="font-semibold">{event.title}</h4>
                        <p className="text-sm text-muted-foreground">{event.date}</p>
                      </div>
                      <div className="flex gap-2">
                        <Badge className={getEventTypeColor(event.type)} variant="secondary">
                          {event.type}
                        </Badge>
                        <Badge className={getEventStatusColor(event.status)} variant="secondary">
                          {event.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold">Reports</h2>
                <p className="text-sm text-muted-foreground">Generated reports and documents</p>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">
                  <FileText className="w-3 h-3 mr-1" />
                  Ready: {readyReports.length}
                </Badge>
                <Button size="sm">
                  <FileText className="w-4 h-4 mr-2" />
                  Generate New Report
                </Button>
              </div>
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Available Reports</CardTitle>
                <CardDescription>Download or generate school reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {reports.map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3">
                        {getReportStatusIcon(report.status)}
                        <div>
                          <h4 className="font-semibold">{report.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {report.generatedDate ? formatDate(report.generatedDate) : 'Generating...'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getReportTypeColor(report.type)} variant="secondary">
                          {report.type}
                        </Badge>
                        {report.status === 'ready' && (
                          <Button size="sm" variant="outline">
                            <Download className="w-4 h-4 mr-1" />
                            Download
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-4">
            <PortalChatTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
