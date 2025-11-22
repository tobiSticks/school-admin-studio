import { useState } from 'react';
import { useAdmissionsPortal } from '../contexts/AdmissionsPortalContext';
import { StatCard } from '../../shared/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserPlus, Users, CheckCircle, FileText } from 'lucide-react';

export default function AdmissionsPortalDashboard() {
  const { stats, applications, admissionTests, enrollments } = useAdmissionsPortal();
  const [activeTab, setActiveTab] = useState('applications');

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <UserPlus className="h-8 w-8 text-primary" />
            Admissions Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Student admissions and enrollment</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Applications" value={stats.totalApplications} icon={FileText} />
          <StatCard title="Pending Review" value={stats.pendingReview} icon={Users} />
          <StatCard title="Admitted" value={stats.admitted} icon={CheckCircle} />
          <StatCard title="Enrolled" value={stats.enrolled} icon={UserPlus} />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="applications">Applications</TabsTrigger>
            <TabsTrigger value="tests">Admission Tests</TabsTrigger>
            <TabsTrigger value="enrollment">Enrollment</TabsTrigger>
          </TabsList>

          <TabsContent value="applications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Applications</CardTitle>
                <CardDescription>New admission applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{app.applicantName}</h4>
                        <p className="text-sm text-muted-foreground">{app.appliedClass} • {app.guardianName}</p>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="outline">{app.status}</Badge>
                        <Button size="sm">Review</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tests" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Admission Test Results</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {admissionTests.map((test) => (
                    <div key={test.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{test.applicantName}</h4>
                        <p className="text-sm text-muted-foreground">{test.totalScore}/{test.maxScore} ({test.percentage}%)</p>
                      </div>
                      <Badge variant={test.result === 'pass' ? 'default' : 'destructive'}>{test.result}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="enrollment" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Enrollment Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {enrollments.map((enr) => (
                    <div key={enr.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{enr.studentName}</h4>
                        <p className="text-sm text-muted-foreground">{enr.admissionNo} • {enr.class}</p>
                      </div>
                      <Badge>{enr.stage}</Badge>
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
