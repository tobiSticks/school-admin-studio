import { useState } from 'react';
import { usePrincipalPortal } from '../contexts/PrincipalPortalContext';
import { StatCard } from '../../shared/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, GraduationCap, Building2, FileCheck, Crown, TrendingUp, Award, Calendar } from 'lucide-react';
import { formatCurrency, formatPercentage } from '../lib/utils';

interface PrincipalPortalDashboardProps {
  externalActiveTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function PrincipalPortalDashboard({ externalActiveTab, onTabChange }: PrincipalPortalDashboardProps) {
  const { stats, overview, staffPerformance, departments, pendingApprovals, events } = usePrincipalPortal();
  const [internalActiveTab, setInternalActiveTab] = useState('overview');
  
  const activeTab = externalActiveTab ?? internalActiveTab;
  const setActiveTab = onTabChange ?? setInternalActiveTab;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Crown className="h-8 w-8 text-primary" />
              Principal Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">School management and oversight</p>
          </div>
          <Button>
            <FileCheck className="mr-2 h-4 w-4" />
            Generate Report
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={stats.totalStudents.toLocaleString()}
            icon={Users}
            description="Enrolled students"
          />
          <StatCard
            title="Total Staff"
            value={stats.totalStaff}
            icon={GraduationCap}
            description="Active staff members"
          />
          <StatCard
            title="Active Classes"
            value={stats.activeClasses}
            icon={Building2}
            description="Running classes"
          />
          <StatCard
            title="Pending Approvals"
            value={stats.pendingApprovals}
            icon={FileCheck}
            description="Require action"
          />
        </div>

        {/* Main Content Tabs - TabsList hidden when using sidebar */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          {!externalActiveTab && (
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="staff">Staff Performance</TabsTrigger>
              <TabsTrigger value="departments">Departments</TabsTrigger>
              <TabsTrigger value="approvals">Approvals</TabsTrigger>
              <TabsTrigger value="events">Events</TabsTrigger>
            </TabsList>
          )}

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Academic Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPercentage(overview.academicPerformance)}</div>
                  <p className="text-xs text-muted-foreground">Overall average</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Attendance Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPercentage(overview.attendanceRate)}</div>
                  <p className="text-xs text-muted-foreground">Student attendance</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Staff Utilization</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPercentage(overview.staffUtilization)}</div>
                  <p className="text-xs text-muted-foreground">Resource efficiency</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Financial Health</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatPercentage(overview.financialHealth)}</div>
                  <p className="text-xs text-muted-foreground">Budget status</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="staff" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Staff</CardTitle>
                <CardDescription>Staff performance ratings and metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {staffPerformance.map((staff) => (
                    <div key={staff.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{staff.name}</h4>
                        <p className="text-sm text-muted-foreground">{staff.role} - {staff.department}</p>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="flex items-center gap-2">
                          <Award className="h-4 w-4 text-yellow-500" />
                          <span className="font-semibold">{staff.rating}/5.0</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{staff.classLoad} classes • {staff.attendance}% attendance</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="departments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Department Summary</CardTitle>
                <CardDescription>Overview of all academic departments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {departments.map((dept) => (
                    <div key={dept.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-lg">{dept.name}</h4>
                        <Badge variant="secondary">{dept.totalStaff} Staff</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">HOD: {dept.hod}</p>
                      <div className="grid grid-cols-3 gap-4 mt-2">
                        <div>
                          <p className="text-xs text-muted-foreground">Students</p>
                          <p className="font-semibold">{dept.totalStudents}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Performance</p>
                          <p className="font-semibold">{formatPercentage(dept.performance)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Budget</p>
                          <p className="font-semibold">{formatCurrency(dept.budget)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="approvals" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Pending Approvals</CardTitle>
                <CardDescription>Items requiring your attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pendingApprovals.map((approval) => (
                    <div key={approval.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={approval.priority === 'high' ? 'destructive' : 'secondary'}>
                            {approval.priority}
                          </Badge>
                          <Badge variant="outline">{approval.type}</Badge>
                        </div>
                        <h4 className="font-semibold">{approval.title}</h4>
                        <p className="text-sm text-muted-foreground">Submitted by {approval.submittedBy} • {approval.date}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">Reject</Button>
                        <Button size="sm">Approve</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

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
                    <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{event.title}</h4>
                        <p className="text-sm text-muted-foreground">{event.date}</p>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="outline">{event.type}</Badge>
                        <Badge>{event.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
