import { useState } from 'react';
import { useVicePrincipalPortal } from '../contexts/VicePrincipalPortalContext';
import { StatCard } from '../components/StatCard';
import { DisciplinaryCaseCard } from '../components/DisciplinaryCaseCard';
import { TeacherReportCard } from '../components/TeacherReportCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  BookOpen,
  Users,
  FileText,
  AlertTriangle,
  UserCog,
  Bell,
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  CheckCircle,
  XCircle,
  Building2,
  GraduationCap,
  Heart,
  MessageSquare,
  Star,
} from 'lucide-react';
import {
  formatDate,
  getSeverityColor,
  getStatusColor,
  getRatingColor,
  getPriorityColor,
  getIssueTypeColor,
  getMeetingTypeColor,
  formatPercentage,
  getPerformanceTrend,
} from '../lib/utils';
import { PortalChatTab } from '@/modules/user-portals/shared/components/PortalChatTab';

interface VicePrincipalPortalDashboardProps {
  externalActiveTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function VicePrincipalPortalDashboard({ externalActiveTab, onTabChange }: VicePrincipalPortalDashboardProps) {
  const {
    stats,
    academicPerformance,
    disciplinaryCases,
    teacherReports,
    teacherPerformance,
    studentWelfareCases,
    meetingSchedule,
    announcements,
    departmentStats,
    updateCaseStatus,
    updateReportStatus,
  } = useVicePrincipalPortal();

  const [internalActiveTab, setInternalActiveTab] = useState('overview');
  const activeTab = externalActiveTab || internalActiveTab;
  const handleTabChange = (tab: string) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setInternalActiveTab(tab);
    }
  };

  const pendingCases = disciplinaryCases.filter(c => c.status === 'pending');
  const pendingReports = teacherReports.filter(r => r.status === 'pending' || r.status === 'overdue');
  const submittedReports = teacherReports.filter(r => r.status === 'submitted');
  const openWelfareCases = studentWelfareCases.filter(c => c.status === 'open' || c.status === 'in_progress');
  const upcomingMeetings = meetingSchedule.filter(m => m.status === 'scheduled');

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-primary to-accent rounded-lg">
                <UserCog className="h-7 w-7 text-primary-foreground" />
              </div>
              Vice Principal Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">Academic operations, discipline & student welfare</p>
          </div>
          <Button>
            <Bell className="w-4 h-4 mr-2" />
            Notifications
            {announcements.length > 0 && (
              <Badge variant="destructive" className="ml-2">{announcements.length}</Badge>
            )}
          </Button>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <StatCard
            title="Total Classes"
            value={stats.totalClasses}
            icon={BookOpen}
            description="Across all levels"
            onClick={() => handleTabChange('academic')}
          />
          <StatCard
            title="Active Teachers"
            value={stats.activeTeachers}
            icon={Users}
            description="Teaching staff"
            onClick={() => handleTabChange('teachers')}
          />
          <StatCard
            title="Pending Reports"
            value={stats.pendingReports}
            icon={FileText}
            description="Awaiting submission"
            variant={stats.pendingReports > 10 ? 'warning' : 'default'}
            onClick={() => handleTabChange('reports')}
          />
          <StatCard
            title="Disciplinary Cases"
            value={pendingCases.length}
            icon={AlertTriangle}
            description="Pending action"
            variant={pendingCases.length > 5 ? 'danger' : 'default'}
            onClick={() => handleTabChange('discipline')}
          />
          <StatCard
            title="Student Welfare"
            value={openWelfareCases.length}
            icon={Heart}
            description="Active cases"
            onClick={() => handleTabChange('welfare')}
          />
          <StatCard
            title="Upcoming Meetings"
            value={upcomingMeetings.length}
            icon={Calendar}
            description="This week"
            variant="primary"
            onClick={() => handleTabChange('meetings')}
          />
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
          {!externalActiveTab && (
            <TabsList className="grid w-full grid-cols-9">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="academic">Academic</TabsTrigger>
              <TabsTrigger value="discipline">Discipline</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
              <TabsTrigger value="teachers">Teachers</TabsTrigger>
              <TabsTrigger value="welfare">Welfare</TabsTrigger>
              <TabsTrigger value="meetings">Meetings</TabsTrigger>
              <TabsTrigger value="messages">Messages</TabsTrigger>
              <TabsTrigger value="departments">Depts</TabsTrigger>
            </TabsList>
          )}

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Announcements */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    Recent Announcements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[280px]">
                    <div className="space-y-4">
                      {announcements.map((announcement) => (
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

              {/* Academic Performance Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Academic Performance Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {academicPerformance.slice(0, 4).map((perf) => {
                      const trend = getPerformanceTrend(perf.improvement);
                      return (
                        <div key={perf.classId} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-semibold">{perf.className}</p>
                            <p className="text-sm text-muted-foreground">{perf.teacherName}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-lg">{formatPercentage(perf.averageScore)}</p>
                            <div className={`flex items-center gap-1 text-xs ${trend.color}`}>
                              {trend.icon === 'up' && <TrendingUp className="w-3 h-3" />}
                              {trend.icon === 'down' && <TrendingDown className="w-3 h-3" />}
                              {trend.icon === 'stable' && <Minus className="w-3 h-3" />}
                              <span>{trend.label}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Pending Disciplinary Cases */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    Pending Cases ({pendingCases.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {pendingCases.slice(0, 3).map((case_) => (
                      <DisciplinaryCaseCard key={case_.id} case_={case_} compact />
                    ))}
                    {pendingCases.length > 3 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full mt-2"
                        onClick={() => handleTabChange('discipline')}
                      >
                        View All ({pendingCases.length})
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Reports Awaiting Review */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-500" />
                    Reports to Review ({submittedReports.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {submittedReports.slice(0, 3).map((report) => (
                      <div key={report.id} className="flex items-center justify-between p-2 border rounded-lg">
                        <div>
                          <p className="font-medium text-sm">{report.teacherName}</p>
                          <p className="text-xs text-muted-foreground">{report.reportType}</p>
                        </div>
                        <Button size="sm" variant="outline">Review</Button>
                      </div>
                    ))}
                    {submittedReports.length > 3 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full mt-2"
                        onClick={() => handleTabChange('reports')}
                      >
                        View All ({submittedReports.length})
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Upcoming Meetings */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    Upcoming Meetings ({upcomingMeetings.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {upcomingMeetings.slice(0, 3).map((meeting) => (
                      <div key={meeting.id} className="p-2 border rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-sm">{meeting.title}</p>
                          <Badge className={getMeetingTypeColor(meeting.type)} variant="secondary">
                            {meeting.type}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(meeting.date)} at {meeting.time}
                        </p>
                      </div>
                    ))}
                    {upcomingMeetings.length > 3 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full mt-2"
                        onClick={() => handleTabChange('meetings')}
                      >
                        View All ({upcomingMeetings.length})
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Academic Performance Tab */}
          <TabsContent value="academic" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Class Performance Analysis</CardTitle>
                <CardDescription>Academic performance by class with improvement trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {academicPerformance.map((perf) => {
                    const trend = getPerformanceTrend(perf.improvement);
                    return (
                      <div key={perf.classId} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold text-lg">{perf.className}</h4>
                            <p className="text-sm text-muted-foreground">Teacher: {perf.teacherName}</p>
                          </div>
                          <Badge>{perf.level}</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Average Score</p>
                            <p className="text-2xl font-bold">{formatPercentage(perf.averageScore)}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Pass Rate</p>
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                              {formatPercentage(perf.passRate)}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t">
                          <div className={`flex items-center gap-2 ${trend.color}`}>
                            {trend.icon === 'up' && <TrendingUp className="w-4 h-4" />}
                            {trend.icon === 'down' && <TrendingDown className="w-4 h-4" />}
                            {trend.icon === 'stable' && <Minus className="w-4 h-4" />}
                            <span className="font-medium">{trend.label} from last term</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Discipline Tab */}
          <TabsContent value="discipline" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold">Disciplinary Cases</h2>
                <p className="text-sm text-muted-foreground">Student discipline records and actions</p>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">
                  Pending: {pendingCases.length}
                </Badge>
                <Badge variant="outline">
                  Total: {disciplinaryCases.length}
                </Badge>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {disciplinaryCases.map((case_) => (
                <DisciplinaryCaseCard
                  key={case_.id}
                  case_={case_}
                  onTakeAction={(id) => updateCaseStatus(id, 'resolved')}
                />
              ))}
            </div>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-semibold">Teacher Reports</h2>
                <p className="text-sm text-muted-foreground">Submitted and pending reports</p>
              </div>
              <div className="flex gap-2">
                <Badge variant="destructive">Overdue: {teacherReports.filter(r => r.status === 'overdue').length}</Badge>
                <Badge variant="secondary">Pending: {pendingReports.length}</Badge>
                <Badge variant="outline">Total: {teacherReports.length}</Badge>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teacherReports.map((report) => (
                <TeacherReportCard
                  key={report.id}
                  report={report}
                  onReview={(id) => updateReportStatus(id, 'reviewed')}
                />
              ))}
            </div>
          </TabsContent>

          {/* Teachers Tab */}
          <TabsContent value="teachers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5" />
                  Teacher Performance
                </CardTitle>
                <CardDescription>Performance metrics and ratings for teaching staff</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {teacherPerformance.map((teacher) => (
                    <div key={teacher.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-primary/10 rounded-full">
                            <Users className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <h4 className="font-semibold">{teacher.teacherName}</h4>
                            <p className="text-sm text-muted-foreground">{teacher.subject} • {teacher.department}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Star className={`w-5 h-5 ${getRatingColor(teacher.rating)}`} />
                          <span className={`font-medium capitalize ${getRatingColor(teacher.rating)}`}>
                            {teacher.rating.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Classes</p>
                          <p className="font-semibold text-lg">{teacher.classesHandled}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Avg. Student Score</p>
                          <p className="font-semibold text-lg">{formatPercentage(teacher.averageStudentScore)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Attendance</p>
                          <p className="font-semibold text-lg">{teacher.attendanceRate}%</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Report Submission</p>
                          <p className="font-semibold text-lg">{teacher.reportSubmissionRate}%</p>
                        </div>
                      </div>
                      <div className="mt-3">
                        <Progress value={teacher.averageStudentScore} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Welfare Tab */}
          <TabsContent value="welfare" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-pink-500" />
                  Student Welfare Cases
                </CardTitle>
                <CardDescription>Active welfare and counseling cases</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {studentWelfareCases.map((welfareCase) => (
                    <div key={welfareCase.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold">{welfareCase.studentName}</h4>
                          <p className="text-sm text-muted-foreground">{welfareCase.admissionNo} • {welfareCase.class}</p>
                        </div>
                        <div className="flex gap-2">
                          <Badge className={getIssueTypeColor(welfareCase.issueType)} variant="secondary">
                            {welfareCase.issueType}
                          </Badge>
                          <Badge className={getStatusColor(welfareCase.status)} variant="secondary">
                            {welfareCase.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{welfareCase.description}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span>{formatDate(welfareCase.date)}</span>
                        </div>
                        {welfareCase.assignedCounselor && (
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4 text-muted-foreground" />
                            <span>{welfareCase.assignedCounselor}</span>
                          </div>
                        )}
                        {welfareCase.followUpDate && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>Follow-up: {formatDate(welfareCase.followUpDate)}</span>
                          </div>
                        )}
                      </div>
                      {welfareCase.notes && (
                        <div className="mt-3 p-3 bg-muted rounded-lg">
                          <p className="text-sm">{welfareCase.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Meetings Tab */}
          <TabsContent value="meetings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Meeting Schedule
                </CardTitle>
                <CardDescription>Upcoming and scheduled meetings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {meetingSchedule.map((meeting) => (
                    <div key={meeting.id} className="flex items-start gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex-shrink-0 w-14 h-14 bg-primary/10 rounded-lg flex flex-col items-center justify-center">
                        <span className="text-xs font-medium text-primary">
                          {new Date(meeting.date).toLocaleDateString('en-US', { month: 'short' })}
                        </span>
                        <span className="text-lg font-bold text-primary">
                          {new Date(meeting.date).getDate()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-semibold">{meeting.title}</h4>
                            <p className="text-sm text-muted-foreground">{meeting.description}</p>
                          </div>
                          <Badge className={getMeetingTypeColor(meeting.type)} variant="secondary">
                            {meeting.type}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            <span>{meeting.time} ({meeting.duration})</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Building2 className="w-4 h-4" />
                            <span>{meeting.location}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {meeting.attendees.map((attendee, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {attendee}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Departments Tab */}
          <TabsContent value="departments" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="w-5 h-5" />
                  Department Overview
                </CardTitle>
                <CardDescription>Performance and statistics by department</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {departmentStats.map((dept) => (
                    <div key={dept.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-semibold text-lg">{dept.name}</h4>
                          <p className="text-sm text-muted-foreground">Head: {dept.head}</p>
                        </div>
                        {dept.pendingReports > 0 && (
                          <Badge variant="destructive">{dept.pendingReports} pending</Badge>
                        )}
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Teachers</p>
                          <p className="font-semibold text-lg">{dept.teacherCount}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Students</p>
                          <p className="font-semibold text-lg">{dept.studentCount}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Performance</p>
                          <p className="font-semibold text-lg">{formatPercentage(dept.averagePerformance)}</p>
                        </div>
                      </div>
                      <div className="mt-3">
                        <Progress value={dept.averagePerformance} className="h-2" />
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