import { useState } from 'react';
import { useVicePrincipalPortal } from '../contexts/VicePrincipalPortalContext';
import { StatCard } from '../../shared/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, FileText, AlertTriangle, UserCog } from 'lucide-react';
import { formatDate } from '../lib/utils';

interface VicePrincipalPortalDashboardProps {
  externalActiveTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function VicePrincipalPortalDashboard({ externalActiveTab, onTabChange }: VicePrincipalPortalDashboardProps) {
  const { stats, academicPerformance, disciplinaryCases, teacherReports } = useVicePrincipalPortal();
  const [internalActiveTab, setInternalActiveTab] = useState('overview');

  const activeTab = externalActiveTab || internalActiveTab;
  const handleTabChange = (tab: string) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setInternalActiveTab(tab);
    }
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <UserCog className="h-8 w-8 text-primary" />
              Vice Principal Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">Academic operations and student welfare</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Classes" value={stats.totalClasses} icon={BookOpen} />
          <StatCard title="Active Teachers" value={stats.activeTeachers} icon={Users} />
          <StatCard title="Pending Reports" value={stats.pendingReports} icon={FileText} />
          <StatCard title="Disciplinary Cases" value={stats.disciplinaryCases} icon={AlertTriangle} />
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange}>
          {!externalActiveTab && (
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="academic">Academic Performance</TabsTrigger>
              <TabsTrigger value="discipline">Discipline</TabsTrigger>
              <TabsTrigger value="reports">Teacher Reports</TabsTrigger>
            </TabsList>
          )}

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Academic Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {academicPerformance.slice(0, 3).map((perf) => (
                      <div key={perf.classId} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{perf.className}</p>
                          <p className="text-sm text-muted-foreground">{perf.teacherName}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{perf.averageScore.toFixed(1)}%</p>
                          <p className="text-xs text-muted-foreground">{perf.passRate.toFixed(1)}% pass rate</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pending Disciplinary Cases</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {disciplinaryCases.filter(c => c.status === 'pending').slice(0, 3).map((case_) => (
                      <div key={case_.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{case_.studentName}</p>
                          <p className="text-sm text-muted-foreground">{case_.class}</p>
                        </div>
                        <Badge variant={case_.severity === 'severe' ? 'destructive' : 'secondary'}>
                          {case_.severity}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="academic" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Class Performance Analysis</CardTitle>
                <CardDescription>Academic performance by class</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {academicPerformance.map((perf) => (
                    <div key={perf.classId} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold">{perf.className}</h4>
                          <p className="text-sm text-muted-foreground">Teacher: {perf.teacherName}</p>
                        </div>
                        <Badge>{perf.level}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 mt-3">
                        <div>
                          <p className="text-sm text-muted-foreground">Average Score</p>
                          <p className="text-lg font-semibold">{perf.averageScore.toFixed(1)}%</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Pass Rate</p>
                          <p className="text-lg font-semibold">{perf.passRate.toFixed(1)}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="discipline" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Disciplinary Cases</CardTitle>
                <CardDescription>Student discipline records and actions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {disciplinaryCases.map((case_) => (
                    <div key={case_.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{case_.studentName}</h4>
                          <p className="text-sm text-muted-foreground">{case_.admissionNo} • {case_.class}</p>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant={case_.severity === 'severe' ? 'destructive' : 'secondary'}>
                            {case_.severity}
                          </Badge>
                          <Badge variant="outline">{case_.status}</Badge>
                        </div>
                      </div>
                      <p className="text-sm">{case_.incident}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(case_.date)}</p>
                      {case_.status === 'pending' && (
                        <div className="flex gap-2 mt-2">
                          <Button size="sm" variant="outline">View Details</Button>
                          <Button size="sm">Take Action</Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Teacher Reports</CardTitle>
                <CardDescription>Submitted and pending reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {teacherReports.map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{report.teacherName}</h4>
                        <p className="text-sm text-muted-foreground">{report.subject} • {report.reportType}</p>
                        <p className="text-xs text-muted-foreground mt-1">Due: {formatDate(report.dueDate)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={report.status === 'pending' ? 'destructive' : 'secondary'}>
                          {report.status}
                        </Badge>
                        {report.status === 'submitted' && (
                          <Button size="sm">Review</Button>
                        )}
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
