import { useState } from 'react';
import { useExaminationOfficerPortal } from '../contexts/ExaminationOfficerPortalContext';
import { StatCard } from '../../shared/components/StatCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, FileText, Users, ClipboardList, ScrollText } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function ExaminationOfficerPortalDashboard() {
  const { stats, examSchedules, examResults, invigilators } = useExaminationOfficerPortal();
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <ScrollText className="h-8 w-8 text-primary" />
              Examination Officer Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">Exam coordination and result management</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Upcoming Exams" value={stats.upcomingExams} icon={Calendar} />
          <StatCard title="Pending Results" value={stats.pendingResults} icon={FileText} />
          <StatCard title="Total Examiners" value={stats.totalExaminers} icon={Users} />
          <StatCard title="Completed Exams" value={stats.completedExams} icon={ClipboardList} />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="schedule">Exam Schedule</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
            <TabsTrigger value="invigilators">Invigilators</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Examinations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {examSchedules.filter(e => e.status === 'scheduled').slice(0, 3).map((exam) => (
                      <div key={exam.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{exam.subject}</p>
                          <p className="text-sm text-muted-foreground">{exam.class} • {exam.examName}</p>
                        </div>
                        <div className="text-right text-xs text-muted-foreground">
                          {formatDate(exam.date)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pending Result Processing</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {examResults.filter(r => r.status === 'pending').slice(0, 3).map((result) => (
                      <div key={result.id} className="flex justify-between items-center">
                        <div>
                          <p className="font-semibold">{result.subject}</p>
                          <p className="text-sm text-muted-foreground">{result.class}</p>
                        </div>
                        <Button size="sm">Process</Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Examination Schedule</CardTitle>
                <CardDescription>Planned and ongoing examinations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {examSchedules.map((exam) => (
                    <div key={exam.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{exam.subject}</h4>
                          <p className="text-sm text-muted-foreground">{exam.class} • {exam.examName}</p>
                        </div>
                        <Badge variant={exam.status === 'completed' ? 'secondary' : 'default'}>
                          {exam.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Date & Time</p>
                          <p className="text-sm">{formatDate(exam.date)} • {exam.startTime}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Duration</p>
                          <p className="text-sm">{exam.duration}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-muted-foreground">Venue</p>
                          <p className="text-sm">{exam.venue}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Invigilator</p>
                          <p className="text-sm">{exam.invigilator}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-2">
                        <Button size="sm" variant="outline">View Details</Button>
                        {exam.status === 'scheduled' && <Button size="sm">Edit Schedule</Button>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="results" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Examination Results</CardTitle>
                <CardDescription>Result processing and analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {examResults.map((result) => (
                    <div key={result.id} className="p-4 border rounded-lg space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{result.subject}</h4>
                          <p className="text-sm text-muted-foreground">{result.class} • {result.examName}</p>
                        </div>
                        <Badge variant={result.status === 'published' ? 'secondary' : 'outline'}>
                          {result.status}
                        </Badge>
                      </div>
                      {result.status === 'published' && (
                        <div className="grid grid-cols-3 gap-2 mt-2">
                          <div>
                            <p className="text-xs text-muted-foreground">Total Students</p>
                            <p className="font-semibold">{result.totalStudents}</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Average Score</p>
                            <p className="font-semibold">{result.averageScore.toFixed(1)}%</p>
                          </div>
                          <div>
                            <p className="text-xs text-muted-foreground">Highest</p>
                            <p className="font-semibold">{result.highestScore}%</p>
                          </div>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">Exam Date: {formatDate(result.examDate)}</p>
                      <div className="flex gap-2 mt-2">
                        {result.status === 'pending' && <Button size="sm">Process Results</Button>}
                        {result.status === 'grading' && <Button size="sm">Continue Grading</Button>}
                        {result.status === 'completed' && <Button size="sm">Publish Results</Button>}
                        {result.status === 'published' && <Button size="sm" variant="outline">View Analysis</Button>}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="invigilators" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Invigilator Management</CardTitle>
                <CardDescription>Assignment and duty roster</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {invigilators.map((invigilator) => (
                    <div key={invigilator.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-semibold">{invigilator.name}</h4>
                        <p className="text-sm text-muted-foreground">{invigilator.department}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Assigned Exams: {invigilator.assignedExams}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={invigilator.availability === 'available' ? 'secondary' : 'outline'}>
                          {invigilator.availability}
                        </Badge>
                        <Button size="sm">Assign Duty</Button>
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
