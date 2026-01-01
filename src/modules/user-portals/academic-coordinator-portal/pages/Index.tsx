import { useState } from 'react';
import { useAcademicCoordinatorPortal } from '../contexts/AcademicCoordinatorPortalContext';
import { StatCard } from '../../shared/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, ClipboardCheck, FileText, GraduationCap } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function AcademicCoordinatorPortalDashboard() {
  const { stats, curriculumPlans, teacherEvaluations, reports } = useAcademicCoordinatorPortal();
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <GraduationCap className="h-8 w-8 text-primary" />
              Academic Coordinator Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">Curriculum planning and teacher development</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Programs" value={stats.totalPrograms} icon={BookOpen} />
          <StatCard title="Active Teachers" value={stats.activeTeachers} icon={Users} />
          <StatCard title="Upcoming Evaluations" value={stats.upcomingEvaluations} icon={ClipboardCheck} />
          <StatCard title="Pending Curriculum" value={stats.pendingCurriculum} icon={FileText} />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="curriculum">Curriculum Plans</TabsTrigger>
            <TabsTrigger value="evaluations">Teacher Evaluations</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Curriculum Plans</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {curriculumPlans.slice(0, 3).map((plan) => (
                      <div key={plan.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{plan.subject}</p>
                          <p className="text-sm text-muted-foreground">{plan.term}</p>
                        </div>
                        <Badge variant={plan.status === 'completed' ? 'secondary' : 'outline'}>
                          {plan.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pending Evaluations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {teacherEvaluations.filter(e => e.status === 'scheduled').slice(0, 3).map((eval_) => (
                      <div key={eval_.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{eval_.teacherName}</p>
                          <p className="text-sm text-muted-foreground">{eval_.department}</p>
                        </div>
                        <Button size="sm">Evaluate</Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="curriculum" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Curriculum Plans</CardTitle>
                <CardDescription>Subject curriculum planning and approval</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {curriculumPlans.map((plan) => (
                    <div key={plan.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{plan.subject}</h4>
                          <p className="text-sm text-muted-foreground">{plan.term} • {plan.class}</p>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant={plan.status === 'completed' ? 'secondary' : plan.status === 'delayed' ? 'destructive' : 'outline'}>
                            {plan.status}
                          </Badge>
                          <Badge>{plan.progress}% complete</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">Teacher: {plan.assignedTeacher}</p>
                      <p className="text-sm text-muted-foreground">Topics: {plan.completedTopics}/{plan.totalTopics}</p>
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" variant="outline">View Details</Button>
                        <Button size="sm">Update Progress</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="evaluations" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Teacher Evaluations</CardTitle>
                <CardDescription>Performance assessments and feedback</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {teacherEvaluations.map((eval_) => (
                    <div key={eval_.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{eval_.teacherName}</h4>
                          <p className="text-sm text-muted-foreground">{eval_.department} • {eval_.evaluationType}</p>
                        </div>
                        <Badge variant={eval_.status === 'completed' ? 'secondary' : 'outline'}>
                          {eval_.status}
                        </Badge>
                      </div>
                      {eval_.status === 'completed' && eval_.rating && (
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          <div>
                            <p className="text-xs text-muted-foreground">Rating</p>
                            <p className="font-semibold">{eval_.rating}/5.0</p>
                          </div>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">Scheduled: {formatDate(eval_.scheduledDate)}</p>
                      <div className="flex gap-2 mt-2">
                        {eval_.status === 'scheduled' && <Button size="sm">Start Evaluation</Button>}
                        {eval_.status === 'completed' && <Button size="sm" variant="outline">View Report</Button>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Academic Reports</CardTitle>
                <CardDescription>Term reports and assessments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {reports.map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{report.title}</h4>
                        <p className="text-sm text-muted-foreground">{report.type} • {report.term}</p>
                        <p className="text-xs text-muted-foreground mt-1">Generated: {formatDate(report.generatedDate)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">View Report</Button>
                        <Button size="sm">Download</Button>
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
