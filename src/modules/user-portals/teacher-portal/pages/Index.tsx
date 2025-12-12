import { useTeacherPortal } from '../contexts/TeacherPortalContext';
import { StatCard } from '../components/StatCard';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BookOpen, 
  Users, 
  ClipboardList, 
  Calendar,
  GraduationCap,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Mail,
  TrendingUp,
  Plus,
  Download,
  Eye
} from 'lucide-react';
import { formatDate, getGradeFromScore, getAttendancePercentage, getSubmissionRate, getBehaviorColor, getStatusColor } from '../lib/utils';

const TeacherPortalDashboard = () => {
  const { 
    stats, 
    classes, 
    students, 
    assignments, 
    lessonPlans, 
    attendanceRecords, 
    messages 
  } = useTeacherPortal();

  const unreadMessages = messages.filter(m => !m.isRead).length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Teacher Portal</h1>
            <p className="text-muted-foreground">Manage your classes and track student progress</p>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Lesson Plan
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Classes"
            value={stats.totalClasses}
            icon={BookOpen}
            description="Active classes"
          />
          <StatCard
            title="Total Students"
            value={stats.totalStudents}
            icon={Users}
            description="Across all classes"
          />
          <StatCard
            title="Pending Assignments"
            value={stats.pendingAssignments}
            icon={ClipboardList}
            description="Require grading"
          />
          <StatCard
            title="Upcoming Lessons"
            value={stats.upcomingLessons}
            icon={Calendar}
            description="This week"
          />
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="classes">Classes</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="lessons">Lesson Plans</TabsTrigger>
            <TabsTrigger value="attendance">Attendance</TabsTrigger>
            <TabsTrigger value="messages">
              Messages
              {unreadMessages > 0 && (
                <Badge variant="destructive" className="ml-2">{unreadMessages}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {/* Upcoming Lessons */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Upcoming Lessons
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {lessonPlans.slice(0, 3).map((lesson) => (
                    <div key={lesson.id} className="flex items-start justify-between p-3 border rounded-lg">
                      <div className="space-y-1">
                        <p className="font-medium">{lesson.title}</p>
                        <p className="text-sm text-muted-foreground">{lesson.class} - {lesson.subject}</p>
                        <p className="text-sm text-muted-foreground">
                          {formatDate(lesson.date)} at {lesson.time}
                        </p>
                      </div>
                      <Badge className={getStatusColor(lesson.status)}>{lesson.status}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Recent Messages */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5" />
                    Recent Messages
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {messages.slice(0, 3).map((message) => (
                    <div key={message.id} className="flex items-start gap-3 p-3 border rounded-lg">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{message.from}</p>
                          {!message.isRead && <Badge variant="destructive">New</Badge>}
                        </div>
                        <p className="text-sm font-medium">{message.subject}</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">{message.preview}</p>
                        <p className="text-xs text-muted-foreground">{formatDate(message.date)}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Class Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Class Performance Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {classes.slice(0, 4).map((classInfo) => (
                  <div key={classInfo.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{classInfo.name}</p>
                        <p className="text-sm text-muted-foreground">{classInfo.totalStudents} students</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{classInfo.averageScore.toFixed(1)}%</p>
                        <p className="text-sm text-muted-foreground">Average Score</p>
                      </div>
                    </div>
                    <Progress value={classInfo.averageScore} className="h-2" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Classes Tab */}
          <TabsContent value="classes" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {classes.map((classInfo) => (
                <Card key={classInfo.id}>
                  <CardHeader>
                    <CardTitle>{classInfo.name}</CardTitle>
                    <CardDescription>
                      {classInfo.level} {classInfo.arm} - {classInfo.subject}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Students</span>
                      <span className="font-medium">{classInfo.totalStudents}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Avg. Score</span>
                      <span className="font-medium">{classInfo.averageScore.toFixed(1)}%</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-sm text-muted-foreground">Next Lesson</span>
                      <p className="text-sm font-medium">{formatDate(classInfo.nextLesson)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <FileText className="h-4 w-4 mr-1" />
                        Report
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Student List</CardTitle>
                <CardDescription>View and manage student information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {students.map((student) => (
                    <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <GraduationCap className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{student.name}</p>
                          <p className="text-sm text-muted-foreground">{student.admissionNo} - {student.class}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">Avg. Score</p>
                          <p className="font-bold">{student.averageScore.toFixed(1)}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">Attendance</p>
                          <p className="font-bold">{student.attendance}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">Behavior</p>
                          <p className={`font-bold capitalize ${getBehaviorColor(student.behavior)}`}>
                            {student.behavior}
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assignments Tab */}
          <TabsContent value="assignments" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">Manage your assignments and track submissions</p>
              <Button onClick={() => window.location.href = '/academic/assignments?role=teacher'}>
                <Plus className="h-4 w-4 mr-2" />
                Go to Assignments Module
              </Button>
            </div>
            <div className="grid gap-4">
              {assignments.map((assignment) => {
                const submissionRate = getSubmissionRate(assignment.totalSubmissions, assignment.totalStudents);
                return (
                  <Card key={assignment.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle>{assignment.title}</CardTitle>
                          <CardDescription>
                            {assignment.class} - {assignment.subject}
                          </CardDescription>
                        </div>
                        <Badge className={getStatusColor(assignment.status)}>
                          {assignment.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Due Date</span>
                        <span className="font-medium">{formatDate(assignment.dueDate)}</span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Submissions</span>
                          <span className="font-medium">
                            {assignment.totalSubmissions}/{assignment.totalStudents} ({submissionRate}%)
                          </span>
                        </div>
                        <Progress value={submissionRate} className="h-2" />
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View Submissions
                        </Button>
                        <Button variant="outline" size="sm">
                          <FileText className="h-4 w-4 mr-1" />
                          Grade
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Lesson Plans Tab */}
          <TabsContent value="lessons" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {lessonPlans.map((lesson) => (
                <Card key={lesson.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle>{lesson.title}</CardTitle>
                        <CardDescription>
                          {lesson.class} - {lesson.subject}
                        </CardDescription>
                      </div>
                      <Badge className={getStatusColor(lesson.status)}>
                        {lesson.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Date & Time</span>
                      <span className="font-medium">{formatDate(lesson.date)} at {lesson.time}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Duration</span>
                      <span className="font-medium">{lesson.duration}</span>
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm text-muted-foreground">Topic</span>
                      <p className="font-medium">{lesson.topic}</p>
                    </div>
                    <div className="space-y-2">
                      <span className="text-sm text-muted-foreground">Learning Objectives</span>
                      <ul className="list-disc list-inside space-y-1">
                        {lesson.objectives.map((obj, idx) => (
                          <li key={idx} className="text-sm">{obj}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="h-4 w-4 mr-1" />
                        View Full
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        <Download className="h-4 w-4 mr-1" />
                        Export
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Attendance Tab */}
          <TabsContent value="attendance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Attendance Records</CardTitle>
                <CardDescription>Track student attendance across your classes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {attendanceRecords.map((record) => {
                    const attendanceRate = getAttendancePercentage(record.present, record.totalStudents);
                    return (
                      <div key={record.id} className="p-4 border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{record.class} - {record.subject}</p>
                            <p className="text-sm text-muted-foreground">{formatDate(record.date)}</p>
                          </div>
                          <Badge variant="outline">{attendanceRate}% Present</Badge>
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-center">
                          <div>
                            <p className="text-2xl font-bold text-green-600">{record.present}</p>
                            <p className="text-xs text-muted-foreground">Present</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-red-600">{record.absent}</p>
                            <p className="text-xs text-muted-foreground">Absent</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold text-yellow-600">{record.late}</p>
                            <p className="text-xs text-muted-foreground">Late</p>
                          </div>
                          <div>
                            <p className="text-2xl font-bold">{record.totalStudents}</p>
                            <p className="text-xs text-muted-foreground">Total</p>
                          </div>
                        </div>
                        <Progress value={attendanceRate} className="h-2" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Messages</CardTitle>
                <CardDescription>Communication from parents, students, and administrators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div key={message.id} className={`p-4 border rounded-lg ${!message.isRead ? 'bg-muted/50' : ''}`}>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{message.from}</p>
                          <Badge variant="outline" className="text-xs">
                            {message.fromType}
                          </Badge>
                          {!message.isRead && <Badge variant="destructive">New</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{formatDate(message.date)}</p>
                      </div>
                      <p className="font-medium mb-2">{message.subject}</p>
                      <p className="text-sm text-muted-foreground mb-3">{message.preview}</p>
                      <Button variant="outline" size="sm">
                        <Mail className="h-4 w-4 mr-1" />
                        Read & Reply
                      </Button>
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
};

export default TeacherPortalDashboard;
