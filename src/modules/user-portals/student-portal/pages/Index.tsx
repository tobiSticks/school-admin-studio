import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useStudentPortal } from '../contexts/StudentPortalContext';
import { StatCard } from '../components/StatCard';
import {
  formatCurrency,
  formatDate,
  formatTime,
  getGradeColor,
  getStatusColor,
  calculateDaysUntil,
} from '../lib/utils';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Mail,
  TrendingUp,
  User,
  BookMarked,
  CreditCard,
  CalendarDays,
  Upload,
  ArrowLeft,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface StudentPortalDashboardProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
}

export default function StudentPortalDashboard({ activeTab: externalActiveTab, onTabChange: externalOnTabChange }: StudentPortalDashboardProps) {
  const {
    studentProfile,
    dashboardStats,
    academicResults,
    assignments,
    exams,
    attendanceRecords,
    attendanceSummary,
    timetable,
    teacherMessages,
    libraryRecords,
    feeRecords,
    events,
    markMessageAsRead,
    submitAssignment,
  } = useStudentPortal();

  const [internalActiveTab, setInternalActiveTab] = useState('overview');
  const activeTab = externalActiveTab ?? internalActiveTab;
  const setActiveTab = externalOnTabChange ?? setInternalActiveTab;
  const { toast } = useToast();

  const handleSubmitAssignment = (assignmentId: string) => {
    submitAssignment(assignmentId);
    toast({
      title: 'Assignment Submitted',
      description: 'Your assignment has been submitted successfully.',
    });
  };

  const unreadMessages = teacherMessages.filter((msg) => !msg.read).length;
  const pendingAssignments = assignments.filter((a) => a.status === 'Pending').length;
  const upcomingExams = exams.filter((e) => calculateDaysUntil(e.date) >= 0 && calculateDaysUntil(e.date) <= 7).length;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage src={studentProfile.profileImage} alt={studentProfile.name} />
            <AvatarFallback>{studentProfile.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-3xl font-bold">{studentProfile.name}</h1>
            <div className="flex flex-wrap gap-2 mt-2">
              <Badge variant="secondary">{studentProfile.studentId}</Badge>
              <Badge variant="outline">{studentProfile.class} - {studentProfile.section}</Badge>
              <Badge variant="outline">Roll No: {studentProfile.rollNumber}</Badge>
            </div>
        </div>
        {activeTab !== 'overview' && (
          <Button variant="outline" onClick={() => setActiveTab('overview')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        )}
      </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Attendance Rate"
          value={`${dashboardStats.attendanceRate}%`}
          icon={CheckCircle2}
          description="This term"
        />
        <StatCard
          title="Average Grade"
          value={dashboardStats.averageGrade}
          icon={TrendingUp}
          description="Overall performance"
        />
        <StatCard
          title="Pending Assignments"
          value={dashboardStats.pendingAssignments}
          icon={FileText}
          description="Due soon"
        />
        <StatCard
          title="Upcoming Exams"
          value={dashboardStats.upcomingExams}
          icon={BookOpen}
          description="Next 7 days"
        />
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="academics">Academics</TabsTrigger>
          <TabsTrigger value="assignments">Assignments</TabsTrigger>
          <TabsTrigger value="exams">Exams</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="timetable">Timetable</TabsTrigger>
          <TabsTrigger value="messages">
            Messages
            {unreadMessages > 0 && (
              <Badge variant="destructive" className="ml-2 h-5 w-5 rounded-full p-0 text-xs">
                {unreadMessages}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="profile">Profile</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Pending Assignments */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Pending Assignments</h3>
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="space-y-4">
                {assignments
                  .filter((a) => a.status === 'Pending')
                  .slice(0, 3)
                  .map((assignment) => (
                    <div key={assignment.id} className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="font-medium">{assignment.title}</p>
                        <p className="text-sm text-muted-foreground">{assignment.subject}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant={calculateDaysUntil(assignment.dueDate) < 3 ? 'destructive' : 'secondary'}>
                          {calculateDaysUntil(assignment.dueDate)} days
                        </Badge>
                      </div>
                    </div>
                  ))}
                {pendingAssignments === 0 && (
                  <p className="text-center text-muted-foreground py-4">No pending assignments</p>
                )}
              </div>
            </Card>

            {/* Upcoming Exams */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Upcoming Exams</h3>
                <BookOpen className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="space-y-4">
                {exams.slice(0, 3).map((exam) => (
                  <div key={exam.id} className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-medium">{exam.subject}</p>
                      <p className="text-sm text-muted-foreground">{formatDate(exam.date)}</p>
                    </div>
                    <div className="text-right">
                      <Badge>{formatTime(exam.time)}</Badge>
                    </div>
                  </div>
                ))}
                {exams.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No upcoming exams</p>
                )}
              </div>
            </Card>

            {/* Recent Messages */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Recent Messages</h3>
                <Mail className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="space-y-4">
                {teacherMessages.slice(0, 3).map((message) => (
                  <div key={message.id} className="space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{message.teacherName}</p>
                          {!message.read && <Badge variant="destructive" className="h-4 px-1.5 text-xs">New</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground">{message.subject}</p>
                      </div>
                    </div>
                    <p className="text-sm line-clamp-2">{message.message}</p>
                  </div>
                ))}
              </div>
            </Card>

            {/* Library Books */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Library Books</h3>
                <BookMarked className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="space-y-4">
                {libraryRecords
                  .filter((record) => record.status === 'Borrowed')
                  .map((record) => (
                    <div key={record.id} className="space-y-2">
                      <p className="font-medium">{record.bookTitle}</p>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Due: {formatDate(record.dueDate)}</span>
                        <Badge variant={calculateDaysUntil(record.dueDate) < 3 ? 'destructive' : 'secondary'}>
                          {calculateDaysUntil(record.dueDate)} days left
                        </Badge>
                      </div>
                    </div>
                  ))}
                {libraryRecords.filter((r) => r.status === 'Borrowed').length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No borrowed books</p>
                )}
              </div>
            </Card>
          </div>
        </TabsContent>

        {/* Academics Tab */}
        <TabsContent value="academics" className="space-y-6">
          {academicResults.map((result) => (
            <Card key={result.id} className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold">{result.term} - {result.academicYear}</h3>
                    <p className="text-muted-foreground">
                      Position: {result.position} of {result.totalStudents}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Overall Score</p>
                    <p className="text-3xl font-bold">{result.overallScore}</p>
                    <Badge className={getGradeColor(result.overallGrade)}>{result.overallGrade}</Badge>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-semibold">Subject Results</h4>
                  <div className="space-y-3">
                    {result.subjects.map((subject, idx) => (
                      <div key={idx} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{subject.subject}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-muted-foreground">
                              CA: {subject.ca1 + subject.ca2} | Exam: {subject.exam}
                            </span>
                            <span className="font-semibold">{subject.total}</span>
                            <Badge className={getGradeColor(subject.grade)}>{subject.grade}</Badge>
                          </div>
                        </div>
                        <Progress value={(subject.total / 100) * 100} className="h-2" />
                        <p className="text-sm text-muted-foreground italic">{subject.teacherRemark}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-sm">
                    <span className="font-medium">Class Teacher:</span> {result.classTeacherRemark}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Principal:</span> {result.principalRemark}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        {/* Assignments Tab */}
        <TabsContent value="assignments" className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground">View and complete your assignments</p>
            <Button onClick={() => window.location.href = '/academic/assignments?role=student'}>
              <BookOpen className="h-4 w-4 mr-2" />
              Go to Assignments Module
            </Button>
          </div>
          {assignments.map((assignment) => (
            <Card key={assignment.id} className="p-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">{assignment.title}</h3>
                      <Badge className={getStatusColor(assignment.status)}>{assignment.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{assignment.subject} • {assignment.teacher}</p>
                  </div>
                  {assignment.score !== undefined && (
                    <div className="text-right">
                      <p className="text-2xl font-bold">{assignment.score}/{assignment.totalMarks}</p>
                    </div>
                  )}
                </div>

                <p className="text-sm">{assignment.description}</p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      Due: {formatDate(assignment.dueDate)}
                    </span>
                    {assignment.submissionDate && (
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        Submitted: {formatDate(assignment.submissionDate)}
                      </span>
                    )}
                  </div>
                  {assignment.status === 'Pending' && (
                    <Button onClick={() => handleSubmitAssignment(assignment.id)} size="sm">
                      <Upload className="h-4 w-4 mr-2" />
                      Submit Assignment
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        {/* Exams Tab */}
        <TabsContent value="exams" className="space-y-4">
          {exams.map((exam) => (
            <Card key={exam.id} className="p-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold">{exam.subject}</h3>
                    <p className="text-lg text-muted-foreground">{exam.title}</p>
                  </div>
                  <Badge variant={calculateDaysUntil(exam.date) < 7 ? 'destructive' : 'secondary'} className="text-sm">
                    {calculateDaysUntil(exam.date)} days away
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">{formatDate(exam.date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Time</p>
                    <p className="font-medium">{formatTime(exam.time)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Duration</p>
                    <p className="font-medium">{exam.duration}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Venue</p>
                    <p className="font-medium">{exam.venue}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <p className="font-medium mb-2">Topics to Cover:</p>
                  <div className="flex flex-wrap gap-2">
                    {exam.topics.map((topic, idx) => (
                      <Badge key={idx} variant="outline">{topic}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-medium mb-1">Instructions:</p>
                  <p className="text-sm text-muted-foreground">{exam.instructions}</p>
                </div>
              </div>
            </Card>
          ))}
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance" className="space-y-6">
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4">Attendance Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-green-600">{attendanceSummary.present}</p>
                <p className="text-sm text-muted-foreground">Present</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-red-600">{attendanceSummary.absent}</p>
                <p className="text-sm text-muted-foreground">Absent</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-600">{attendanceSummary.late}</p>
                <p className="text-sm text-muted-foreground">Late</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600">{attendanceSummary.excused}</p>
                <p className="text-sm text-muted-foreground">Excused</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold">{attendanceSummary.percentage}%</p>
                <p className="text-sm text-muted-foreground">Attendance Rate</p>
              </div>
            </div>
            <Progress value={attendanceSummary.percentage} className="h-3" />
          </Card>

          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4">Recent Attendance</h3>
            <div className="space-y-2">
              {attendanceRecords.slice(-10).reverse().map((record, idx) => (
                <div key={idx} className="flex items-center justify-between py-2">
                  <span className="text-sm">{formatDate(record.date)}</span>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(record.status)}>{record.status}</Badge>
                    {record.remarks && (
                      <span className="text-sm text-muted-foreground italic">{record.remarks}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* Timetable Tab */}
        <TabsContent value="timetable" className="space-y-4">
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => {
            const daySchedule = timetable.filter((slot) => slot.day === day);
            if (daySchedule.length === 0) return null;

            return (
              <Card key={day} className="p-6">
                <h3 className="text-xl font-semibold mb-4">{day}</h3>
                <div className="space-y-3">
                  {daySchedule.map((slot, idx) => (
                    <div key={idx} className="flex items-center gap-4 p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 min-w-[120px]">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{slot.time}</span>
                      </div>
                      <Separator orientation="vertical" className="h-8" />
                      <div className="flex-1">
                        <p className="font-medium">{slot.subject}</p>
                        <p className="text-sm text-muted-foreground">{slot.teacher} • {slot.room}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </TabsContent>

        {/* Messages Tab */}
        <TabsContent value="messages" className="space-y-4">
          {teacherMessages.map((message) => (
            <Card key={message.id} className="p-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">{message.teacherName}</h3>
                      {!message.read && <Badge variant="destructive">New</Badge>}
                      <Badge variant={message.priority === 'High' ? 'destructive' : 'secondary'}>
                        {message.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{message.subject}</p>
                  </div>
                  <span className="text-sm text-muted-foreground">{formatDate(message.date)}</span>
                </div>
                <p className="text-sm">{message.message}</p>
                {!message.read && (
                  <Button
                    onClick={() => markMessageAsRead(message.id)}
                    variant="outline"
                    size="sm"
                  >
                    Mark as Read
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </TabsContent>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={studentProfile.profileImage} alt={studentProfile.name} />
                <AvatarFallback>{studentProfile.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-2xl font-bold">{studentProfile.name}</h3>
                <p className="text-muted-foreground">{studentProfile.studentId}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-lg">Personal Information</h4>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Date of Birth</p>
                    <p className="font-medium">{formatDate(studentProfile.dateOfBirth)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Gender</p>
                    <p className="font-medium">{studentProfile.gender}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Blood Group</p>
                    <p className="font-medium">{studentProfile.bloodGroup}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{studentProfile.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{studentProfile.phone}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-lg">Academic Information</h4>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Class</p>
                    <p className="font-medium">{studentProfile.class} - {studentProfile.section}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Roll Number</p>
                    <p className="font-medium">{studentProfile.rollNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Academic Year</p>
                    <p className="font-medium">{studentProfile.academicYear}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Admission Date</p>
                    <p className="font-medium">{formatDate(studentProfile.admissionDate)}</p>
                  </div>
                </div>

                <Separator />

                <h4 className="font-semibold text-lg">Guardian Information</h4>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Guardian Name</p>
                    <p className="font-medium">{studentProfile.guardianName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Guardian Phone</p>
                    <p className="font-medium">{studentProfile.guardianPhone}</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Fee Records */}
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4">Fee Payment Records</h3>
            <div className="space-y-4">
              {feeRecords.map((fee) => (
                <div key={fee.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium">{fee.feeType}</p>
                    <p className="text-sm text-muted-foreground">{fee.term} - {fee.academicYear}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {formatCurrency(fee.paid)} / {formatCurrency(fee.amount)}
                    </p>
                    <Badge className={getStatusColor(fee.status)}>{fee.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Events */}
          <Card className="p-6">
            <h3 className="text-xl font-semibold mb-4">Upcoming Events</h3>
            <div className="space-y-4">
              {events.map((event) => (
                <div key={event.id} className="space-y-2 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{event.title}</h4>
                        {event.mandatory && <Badge variant="destructive">Mandatory</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                    </div>
                    <Badge variant="outline">{event.type}</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-4 w-4" />
                      {formatDate(event.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {formatTime(event.time)}
                    </span>
                    <span>{event.location}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
