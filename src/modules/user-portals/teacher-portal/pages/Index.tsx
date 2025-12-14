import { useState } from 'react';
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
  Eye,
  ArrowLeft
} from 'lucide-react';
import { formatDate, getGradeFromScore, getAttendancePercentage, getSubmissionRate, getBehaviorColor, getStatusColor } from '../lib/utils';
import { AssignmentProvider, useAssignment } from '@/modules/academic-modules/assignment-module/contexts/AssignmentContext';
import { TeacherCreateAssignment } from '@/modules/academic-modules/assignment-module/components/TeacherCreateAssignment';
import { TeacherSubmissionsList } from '@/modules/academic-modules/assignment-module/components/TeacherSubmissionsList';
import { format } from 'date-fns';

type AssignmentViewState = 
  | { type: 'list' }
  | { type: 'create' }
  | { type: 'submissions'; assignmentId: string };

function EmbeddedTeacherAssignments() {
  const { assignments, submissions } = useAssignment();
  const [view, setView] = useState<AssignmentViewState>({ type: 'list' });

  if (view.type === 'create') {
    return <TeacherCreateAssignment onBack={() => setView({ type: 'list' })} />;
  }

  if (view.type === 'submissions') {
    const assignment = assignments.find(a => a.id === view.assignmentId);
    if (assignment) {
      return <TeacherSubmissionsList assignment={assignment} onBack={() => setView({ type: 'list' })} />;
    }
  }

  const teacherAssignments = assignments.filter(a => a.teacherId === 'teacher-1');
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Create and manage assignments for your classes</p>
        <Button onClick={() => setView({ type: 'create' })}>
          <Plus className="h-4 w-4 mr-2" />
          Create Assignment
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { icon: BookOpen, label: 'Total', value: teacherAssignments.length, color: 'bg-primary/10 text-primary' },
          { icon: CheckCircle2, label: 'Published', value: teacherAssignments.filter(a => a.status === 'published').length, color: 'bg-green-100 text-green-600' },
          { icon: Users, label: 'Submissions', value: submissions.filter(s => teacherAssignments.some(a => a.id === s.assignmentId)).length, color: 'bg-blue-100 text-blue-600' },
          { icon: Clock, label: 'Pending Review', value: submissions.filter(s => s.status === 'submitted').length, color: 'bg-orange-100 text-orange-600' }
        ].map(stat => (
          <Card key={stat.label}>
            <CardContent className="pt-4 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground">{stat.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4">
        {teacherAssignments.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No assignments yet. Click "Create Assignment" to get started.
            </CardContent>
          </Card>
        ) : (
          teacherAssignments.map(a => (
            <Card key={a.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex justify-between">
                  <div>
                    <CardTitle className="text-lg">{a.title}</CardTitle>
                    <CardDescription>{a.subject} • {a.class}</CardDescription>
                  </div>
                  <Badge variant={a.status === 'published' ? 'default' : 'secondary'}>{a.status}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{a.duration}min</span>
                  <span className="flex items-center gap-1"><BookOpen className="h-4 w-4" />{a.questions.length} questions</span>
                  <span className="ml-auto">Due: {format(new Date(a.dueDate), 'MMM dd, yyyy')}</span>
                </div>
                <div className="text-xs text-muted-foreground mb-3 border-t pt-2">
                  <div>Created by: <span className="font-medium">{a.createdByName}</span> on {format(new Date(a.createdAt), 'MMM dd, yyyy')}</div>
                  {a.updatedAt && (
                    <div>Last updated by: <span className="font-medium">{a.updatedByName}</span></div>
                  )}
                </div>
                <Button variant="outline" size="sm" onClick={() => setView({ type: 'submissions', assignmentId: a.id })}>
                  <Eye className="h-4 w-4 mr-1" />
                  View Submissions
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

const TeacherPortalDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [showReport, setShowReport] = useState<string | null>(null);
  const { 
    stats, 
    classes, 
    students, 
    assignments, 
    lessonPlans, 
    attendanceRecords, 
    messages 
  } = useTeacherPortal();

  const selectedClass = selectedClassId ? classes.find(c => c.id === selectedClassId) : null;
  const classStudents = selectedClass ? students.filter(s => s.class === selectedClass.name) : [];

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
        <Tabs value={activeTab} defaultValue="overview" className="space-y-4" onValueChange={(value) => setActiveTab(value)}>
          <div className="flex items-center gap-4">
            {activeTab !== 'overview' && (
              <Button variant="ghost" size="sm" onClick={() => setActiveTab('overview')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            )}
          </div>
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
          <TabsContent value="classes" className="space-y-8">
            {/* Class Detail View */}
            {selectedClassId && selectedClass ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <Button variant="ghost" size="sm" onClick={() => setSelectedClassId(null)}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Classes
                  </Button>
                </div>
                
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border p-6 md:p-8">
                  <h2 className="text-2xl font-bold mb-2">{selectedClass.name}</h2>
                  <p className="text-muted-foreground mb-4">{selectedClass.subject} • {selectedClass.level} {selectedClass.arm}</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                      <div className="text-2xl font-bold">{selectedClass.totalStudents}</div>
                      <div className="text-xs text-muted-foreground">Students</div>
                    </div>
                    <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                      <div className="text-2xl font-bold">{selectedClass.averageScore.toFixed(0)}%</div>
                      <div className="text-xs text-muted-foreground">Average Score</div>
                    </div>
                    <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                      <div className="text-2xl font-bold">{formatDate(selectedClass.nextLesson)}</div>
                      <div className="text-xs text-muted-foreground">Next Lesson</div>
                    </div>
                    <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                      <div className="text-2xl font-bold">{classStudents.length}</div>
                      <div className="text-xs text-muted-foreground">Enrolled</div>
                    </div>
                  </div>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Students in {selectedClass.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {classStudents.length === 0 ? (
                        <p className="text-muted-foreground text-center py-8">No students found in this class.</p>
                      ) : (
                        classStudents.map(student => (
                          <div key={student.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                            <div className="flex items-center gap-4">
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-primary font-semibold">{student.name.charAt(0)}</span>
                              </div>
                              <div>
                                <p className="font-medium">{student.name}</p>
                                <p className="text-sm text-muted-foreground">{student.admissionNo}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-6">
                              <div className="text-right">
                                <p className="font-semibold">{student.averageScore.toFixed(0)}%</p>
                                <p className="text-xs text-muted-foreground">Average</p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold">{student.attendance}%</p>
                                <p className="text-xs text-muted-foreground">Attendance</p>
                              </div>
                              <Badge className={getBehaviorColor(student.behavior)}>{student.behavior}</Badge>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : showReport ? (
              /* Report View */
              (() => {
                const reportClass = classes.find(c => c.id === showReport);
                const reportStudents = reportClass ? students.filter(s => s.class === reportClass.name) : [];
                if (!reportClass) return null;
                return (
                  <div className="space-y-6">
                    <div className="flex items-center gap-4">
                      <Button variant="ghost" size="sm" onClick={() => setShowReport(null)}>
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Classes
                      </Button>
                    </div>
                    
                    <Card>
                      <CardHeader className="border-b">
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="flex items-center gap-2">
                              <FileText className="h-5 w-5" />
                              Class Performance Report
                            </CardTitle>
                            <CardDescription>{reportClass.name} • {reportClass.subject}</CardDescription>
                          </div>
                          <Button size="sm">
                            <Download className="h-4 w-4 mr-2" />
                            Download PDF
                          </Button>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-6 space-y-6">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="p-4 border rounded-lg text-center">
                            <div className="text-3xl font-bold text-primary">{reportClass.totalStudents}</div>
                            <div className="text-sm text-muted-foreground">Total Students</div>
                          </div>
                          <div className="p-4 border rounded-lg text-center">
                            <div className="text-3xl font-bold text-emerald-600">{reportClass.averageScore.toFixed(1)}%</div>
                            <div className="text-sm text-muted-foreground">Class Average</div>
                          </div>
                          <div className="p-4 border rounded-lg text-center">
                            <div className="text-3xl font-bold text-blue-600">{reportStudents.filter(s => s.averageScore >= 70).length}</div>
                            <div className="text-sm text-muted-foreground">Above 70%</div>
                          </div>
                          <div className="p-4 border rounded-lg text-center">
                            <div className="text-3xl font-bold text-amber-600">{reportStudents.filter(s => s.averageScore < 50).length}</div>
                            <div className="text-sm text-muted-foreground">Below 50%</div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-4">Student Performance Breakdown</h4>
                          <div className="border rounded-lg overflow-hidden">
                            <table className="w-full">
                              <thead className="bg-muted/50">
                                <tr>
                                  <th className="text-left p-3 text-sm font-medium">Student</th>
                                  <th className="text-center p-3 text-sm font-medium">Avg Score</th>
                                  <th className="text-center p-3 text-sm font-medium">Attendance</th>
                                  <th className="text-center p-3 text-sm font-medium">Behavior</th>
                                  <th className="text-center p-3 text-sm font-medium">Grade</th>
                                </tr>
                              </thead>
                              <tbody>
                                {reportStudents.map(student => (
                                  <tr key={student.id} className="border-t">
                                    <td className="p-3">
                                      <div className="font-medium">{student.name}</div>
                                      <div className="text-xs text-muted-foreground">{student.admissionNo}</div>
                                    </td>
                                    <td className="text-center p-3">
                                      <span className={student.averageScore >= 70 ? 'text-emerald-600' : student.averageScore >= 50 ? 'text-blue-600' : 'text-amber-600'}>
                                        {student.averageScore.toFixed(0)}%
                                      </span>
                                    </td>
                                    <td className="text-center p-3">{student.attendance}%</td>
                                    <td className="text-center p-3">
                                      <Badge variant="outline" className={getBehaviorColor(student.behavior)}>{student.behavior}</Badge>
                                    </td>
                                    <td className="text-center p-3 font-semibold">{getGradeFromScore(student.averageScore)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                );
              })()
            ) : (
              /* Default Classes List View */
              <>
                {/* Hero Summary Section */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border p-6 md:p-8">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                  <div className="relative">
                    <h2 className="text-2xl font-bold mb-2">My Classes Overview</h2>
                    <p className="text-muted-foreground mb-6">Track performance and manage your teaching assignments</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-xl bg-primary/10">
                            <BookOpen className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <div className="text-2xl font-bold">{classes.length}</div>
                            <div className="text-xs text-muted-foreground">Classes</div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-xl bg-emerald-500/10">
                            <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <div>
                            <div className="text-2xl font-bold">{classes.reduce((acc, c) => acc + c.totalStudents, 0)}</div>
                            <div className="text-xs text-muted-foreground">Students</div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-xl bg-blue-500/10">
                            <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <div className="text-2xl font-bold">{(classes.reduce((acc, c) => acc + c.averageScore, 0) / classes.length).toFixed(0)}%</div>
                            <div className="text-xs text-muted-foreground">Avg Score</div>
                          </div>
                        </div>
                      </div>
                      <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 rounded-xl bg-violet-500/10">
                            <GraduationCap className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                          </div>
                          <div>
                            <div className="text-2xl font-bold">{[...new Set(classes.map(c => c.subject))].length}</div>
                            <div className="text-xs text-muted-foreground">Subjects</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Classes by Subject */}
                <div className="space-y-6">
                  {(() => {
                    const subjects = [...new Set(classes.map(c => c.subject))];
                    const subjectColors = [
                      { bg: 'bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/20' },
                      { bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/20' },
                      { bg: 'bg-violet-500/10', text: 'text-violet-600 dark:text-violet-400', border: 'border-violet-500/20' },
                      { bg: 'bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/20' },
                      { bg: 'bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/20' },
                    ];
                    
                    return subjects.map((subject, idx) => {
                      const subjectClasses = classes.filter(c => c.subject === subject);
                      const color = subjectColors[idx % subjectColors.length];
                      const avgScore = subjectClasses.reduce((acc, c) => acc + c.averageScore, 0) / subjectClasses.length;
                      
                      return (
                        <div key={subject} className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`p-2.5 rounded-xl ${color.bg}`}>
                                <BookOpen className={`h-5 w-5 ${color.text}`} />
                              </div>
                              <div>
                                <h3 className="text-lg font-semibold">{subject}</h3>
                                <p className="text-sm text-muted-foreground">
                                  {subjectClasses.length} {subjectClasses.length === 1 ? 'class' : 'classes'} • {subjectClasses.reduce((acc, c) => acc + c.totalStudents, 0)} students
                                </p>
                              </div>
                            </div>
                            <div className={`px-3 py-1.5 rounded-full text-sm font-medium ${color.bg} ${color.text}`}>
                              {avgScore.toFixed(0)}% avg
                            </div>
                          </div>
                          
                          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {subjectClasses.map((classInfo) => {
                              const performanceLevel = classInfo.averageScore >= 70 ? 'excellent' : classInfo.averageScore >= 50 ? 'good' : 'attention';
                              const performanceConfig = {
                                excellent: { label: 'Excellent', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-500/10', badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' },
                                good: { label: 'Good', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-500/10', badge: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20' },
                                attention: { label: 'Needs Attention', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-500/10', badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' }
                              };
                              const config = performanceConfig[performanceLevel];
                              
                              return (
                                <Card key={classInfo.id} className="group overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-muted/50">
                                  <CardContent className="p-0">
                                    <div className={`h-1.5 ${config.bg}`}>
                                      <div 
                                        className={`h-full transition-all duration-500 ${performanceLevel === 'excellent' ? 'bg-emerald-500' : performanceLevel === 'good' ? 'bg-blue-500' : 'bg-amber-500'}`}
                                        style={{ width: `${classInfo.averageScore}%` }}
                                      />
                                    </div>
                                    <div className="p-5">
                                      <div className="flex items-start justify-between mb-4">
                                        <div>
                                          <h4 className="font-semibold text-lg group-hover:text-primary transition-colors">
                                            {classInfo.level} {classInfo.arm}
                                          </h4>
                                          <div className="flex items-center gap-2 mt-1">
                                            <Users className="h-3.5 w-3.5 text-muted-foreground" />
                                            <span className="text-sm text-muted-foreground">{classInfo.totalStudents} students</span>
                                          </div>
                                        </div>
                                        <div className={`px-2.5 py-1 rounded-lg text-sm font-semibold border ${config.badge}`}>
                                          {classInfo.averageScore.toFixed(0)}%
                                        </div>
                                      </div>
                                      
                                      <div className="space-y-3 mb-4">
                                        <div className="flex items-center justify-between">
                                          <span className="text-sm text-muted-foreground">Performance</span>
                                          <span className={`text-sm font-medium ${config.color}`}>{config.label}</span>
                                        </div>
                                        <div className={`h-2 rounded-full ${config.bg} overflow-hidden`}>
                                          <div 
                                            className={`h-full rounded-full transition-all duration-700 ${performanceLevel === 'excellent' ? 'bg-emerald-500' : performanceLevel === 'good' ? 'bg-blue-500' : 'bg-amber-500'}`}
                                            style={{ width: `${classInfo.averageScore}%` }}
                                          />
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-5 pb-4 border-b">
                                        <Calendar className="h-4 w-4" />
                                        <span>Next lesson: {formatDate(classInfo.nextLesson)}</span>
                                      </div>

                                      <div className="flex gap-2">
                                        <Button variant="default" size="sm" className="flex-1 shadow-sm" onClick={() => setSelectedClassId(classInfo.id)}>
                                          <Eye className="h-4 w-4 mr-1.5" />
                                          View Class
                                        </Button>
                                        <Button variant="outline" size="sm" className="flex-1" onClick={() => setShowReport(classInfo.id)}>
                                          <FileText className="h-4 w-4 mr-1.5" />
                                          Report
                                        </Button>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </>
            )}
          </TabsContent>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-8">
            {/* Hero Summary */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-background border p-6 md:p-8">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="relative">
                <h2 className="text-2xl font-bold mb-2">My Students</h2>
                <p className="text-muted-foreground mb-6">View students organized by the classes you teach</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-emerald-500/10">
                        <Users className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{students.length}</div>
                        <div className="text-xs text-muted-foreground">Total Students</div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-blue-500/10">
                        <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{classes.length}</div>
                        <div className="text-xs text-muted-foreground">Classes</div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-violet-500/10">
                        <TrendingUp className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{(students.reduce((acc, s) => acc + s.averageScore, 0) / students.length).toFixed(0)}%</div>
                        <div className="text-xs text-muted-foreground">Avg Score</div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-background/80 backdrop-blur-sm rounded-xl p-4 border shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-amber-500/10">
                        <CheckCircle2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{(students.reduce((acc, s) => acc + s.attendance, 0) / students.length).toFixed(0)}%</div>
                        <div className="text-xs text-muted-foreground">Avg Attendance</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Classes with Students */}
            <div className="space-y-6">
              {(() => {
                const subjectColors = [
                  { bg: 'bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-500/20', cardBg: 'hover:bg-blue-500/5' },
                  { bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-500/20', cardBg: 'hover:bg-emerald-500/5' },
                  { bg: 'bg-violet-500/10', text: 'text-violet-600 dark:text-violet-400', border: 'border-violet-500/20', cardBg: 'hover:bg-violet-500/5' },
                  { bg: 'bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-500/20', cardBg: 'hover:bg-amber-500/5' },
                  { bg: 'bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-500/20', cardBg: 'hover:bg-rose-500/5' },
                ];

                return classes.map((classInfo, idx) => {
                  const color = subjectColors[idx % subjectColors.length];
                  const classStudents = students.filter(s => s.class === classInfo.name);
                  const classAvgScore = classStudents.length > 0 
                    ? classStudents.reduce((acc, s) => acc + s.averageScore, 0) / classStudents.length 
                    : 0;

                  return (
                    <Card key={classInfo.id} className={`overflow-hidden transition-all duration-300 ${color.cardBg}`}>
                      <CardHeader className={`${color.bg} border-b ${color.border}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`p-2.5 rounded-xl bg-background/80`}>
                              <BookOpen className={`h-5 w-5 ${color.text}`} />
                            </div>
                            <div>
                              <CardTitle className="text-lg">{classInfo.name}</CardTitle>
                              <CardDescription className="flex items-center gap-2">
                                <span>{classInfo.subject}</span>
                                <span>•</span>
                                <span>{classInfo.level} {classInfo.arm}</span>
                              </CardDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="text-sm text-muted-foreground">Students</div>
                              <div className="text-xl font-bold">{classStudents.length}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-muted-foreground">Avg Score</div>
                              <div className={`text-xl font-bold ${classAvgScore >= 70 ? 'text-emerald-600' : classAvgScore >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                {classAvgScore.toFixed(0)}%
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-4">
                        {classStudents.length === 0 ? (
                          <div className="py-8 text-center text-muted-foreground">
                            <Users className="h-10 w-10 mx-auto mb-2 opacity-30" />
                            <p>No students in this class</p>
                          </div>
                        ) : (
                          <div className="grid gap-3">
                            {classStudents.map((student) => (
                              <div 
                                key={student.id} 
                                className="flex items-center justify-between p-4 rounded-xl border bg-background/50 hover:bg-background hover:shadow-md transition-all duration-200"
                              >
                                <div className="flex items-center gap-4">
                                  <div className={`h-11 w-11 rounded-full ${color.bg} flex items-center justify-center`}>
                                    <GraduationCap className={`h-5 w-5 ${color.text}`} />
                                  </div>
                                  <div>
                                    <p className="font-semibold">{student.name}</p>
                                    <p className="text-sm text-muted-foreground">{student.admissionNo}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-6">
                                  <div className="text-center hidden sm:block">
                                    <p className="text-xs text-muted-foreground mb-0.5">Score</p>
                                    <div className="flex items-center gap-1.5">
                                      <Progress value={student.averageScore} className="w-16 h-1.5" />
                                      <span className="font-semibold text-sm">{student.averageScore.toFixed(0)}%</span>
                                    </div>
                                  </div>
                                  <div className="text-center hidden md:block">
                                    <p className="text-xs text-muted-foreground mb-0.5">Attendance</p>
                                    <p className="font-semibold text-sm">{student.attendance}%</p>
                                  </div>
                                  <div className="text-center hidden lg:block">
                                    <p className="text-xs text-muted-foreground mb-0.5">Behavior</p>
                                    <Badge 
                                      variant="outline" 
                                      className={`capitalize ${getBehaviorColor(student.behavior)}`}
                                    >
                                      {student.behavior}
                                    </Badge>
                                  </div>
                                  <Button variant="outline" size="sm" className="gap-1.5">
                                    <Eye className="h-4 w-4" />
                                    <span className="hidden sm:inline">View</span>
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                });
              })()}
            </div>
          </TabsContent>

          {/* Assignments Tab - Embedded Assignment Module */}
          <TabsContent value="assignments" className="space-y-4">
            <AssignmentProvider userRole="teacher">
              <EmbeddedTeacherAssignments />
            </AssignmentProvider>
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
