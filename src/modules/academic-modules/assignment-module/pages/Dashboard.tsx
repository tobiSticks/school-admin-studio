import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AssignmentProvider, useAssignment } from '../contexts/AssignmentContext';
import { StudentAssignmentList } from '../components/StudentAssignmentList';
import { AssignmentAttempt } from '../components/AssignmentAttempt';
import { SubmissionView } from '../components/SubmissionView';
import { TeacherCreateAssignment } from '../components/TeacherCreateAssignment';
import { TeacherSubmissionsList } from '../components/TeacherSubmissionsList';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Plus, BookOpen, Users, Clock, CheckCircle, Eye } from 'lucide-react';
import { format } from 'date-fns';

interface AssignmentDashboardProps {
  role?: 'student' | 'teacher';
}

type ViewState = 
  | { type: 'list' }
  | { type: 'attempt'; assignmentId: string }
  | { type: 'view-submission'; assignmentId: string }
  | { type: 'create' }
  | { type: 'teacher-submissions'; assignmentId: string };

function AssignmentDashboardContent() {
  const { assignments, submissions, currentUserRole, currentUserId, currentUserClass, getStudentSubmission, startAssignment } = useAssignment();
  const [view, setView] = useState<ViewState>({ type: 'list' });

  const handleStartAssignment = (assignmentId: string) => {
    const existingSubmission = getStudentSubmission(assignmentId, currentUserId);
    if (!existingSubmission) startAssignment(assignmentId);
    setView({ type: 'attempt', assignmentId });
  };

  if (currentUserRole === 'student') {
    if (view.type === 'attempt') {
      const assignment = assignments.find(a => a.id === view.assignmentId);
      const submission = getStudentSubmission(view.assignmentId, currentUserId);
      if (assignment && submission) {
        return <div className="min-h-screen bg-background p-6"><AssignmentAttempt assignment={assignment} submission={submission} onBack={() => setView({ type: 'list' })} /></div>;
      }
    }
    if (view.type === 'view-submission') {
      const assignment = assignments.find(a => a.id === view.assignmentId);
      const submission = getStudentSubmission(view.assignmentId, currentUserId);
      if (assignment && submission) {
        return <div className="min-h-screen bg-background p-6"><SubmissionView assignment={assignment} submission={submission} onBack={() => setView({ type: 'list' })} /></div>;
      }
    }
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-xl p-6 mb-8 shadow-lg">
            <h1 className="text-2xl font-bold mb-2">My Assignments</h1>
            <p className="opacity-90">Complete your assignments on time. The timer starts when you click "Start".</p>
            <Badge variant="secondary" className="mt-3">{currentUserClass}</Badge>
          </div>
          <StudentAssignmentList onStartAssignment={handleStartAssignment} onViewSubmission={(id) => setView({ type: 'view-submission', assignmentId: id })} />
        </div>
      </div>
    );
  }

  if (view.type === 'create') return <div className="min-h-screen bg-background p-6"><TeacherCreateAssignment onBack={() => setView({ type: 'list' })} /></div>;
  if (view.type === 'teacher-submissions') {
    const assignment = assignments.find(a => a.id === view.assignmentId);
    if (assignment) return <div className="min-h-screen bg-background p-6"><TeacherSubmissionsList assignment={assignment} onBack={() => setView({ type: 'list' })} /></div>;
  }

  const teacherAssignments = assignments.filter(a => a.teacherId === 'teacher-1');
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-xl p-6 mb-8 shadow-lg flex items-center justify-between">
          <div><h1 className="text-2xl font-bold mb-2">Assignment Management</h1><p className="opacity-90">Create timed assignments and review submissions.</p></div>
          <Button variant="secondary" onClick={() => setView({ type: 'create' })} className="gap-2"><Plus className="h-4 w-4" />Create Assignment</Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[{ icon: BookOpen, label: 'Total', value: teacherAssignments.length, color: 'primary' }, { icon: CheckCircle, label: 'Published', value: teacherAssignments.filter(a => a.status === 'published').length, color: 'green' }, { icon: Users, label: 'Submissions', value: submissions.filter(s => teacherAssignments.some(a => a.id === s.assignmentId)).length, color: 'blue' }, { icon: Clock, label: 'Pending', value: submissions.filter(s => s.status === 'submitted').length, color: 'orange' }].map(stat => (
            <Card key={stat.label}><CardContent className="pt-4 flex items-center gap-3"><div className={`p-2 bg-${stat.color}-100 rounded-lg`}><stat.icon className={`h-5 w-5 text-${stat.color}-600`} /></div><div><div className="text-2xl font-bold">{stat.value}</div><div className="text-xs text-muted-foreground">{stat.label}</div></div></CardContent></Card>
          ))}
        </div>
        <Tabs defaultValue="all"><TabsList><TabsTrigger value="all">All</TabsTrigger><TabsTrigger value="published">Published</TabsTrigger></TabsList>
          <TabsContent value="all" className="mt-4 grid gap-4">
            {teacherAssignments.map(a => (
              <Card key={a.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex justify-between">
                    <div>
                      <CardTitle className="text-lg">{a.title}</CardTitle>
                      <CardDescription>{a.subject} • {a.class}</CardDescription>
                    </div>
                    <Badge>{a.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <Clock className="h-4 w-4" />{a.duration}min
                    <BookOpen className="h-4 w-4" />{a.questions.length}q
                    <span className="ml-auto">Due: {format(new Date(a.dueDate), 'MMM dd')}</span>
                  </div>
                  <div className="text-xs text-muted-foreground mb-3 border-t pt-2">
                    <div>Created by: <span className="font-medium">{a.createdByName}</span></div>
                    <div>Created at: <span className="font-medium">{format(new Date(a.createdAt), 'MMM dd, yyyy • HH:mm')}</span></div>
                    {a.updatedAt && (
                      <div className="mt-1">
                        Last updated by: <span className="font-medium">{a.updatedByName}</span> at {format(new Date(a.updatedAt), 'MMM dd, yyyy • HH:mm')}
                      </div>
                    )}
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setView({ type: 'teacher-submissions', assignmentId: a.id })}>
                    <Eye className="h-4 w-4 mr-1" />View Submissions
                  </Button>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
          <TabsContent value="published" className="mt-4 grid gap-4">{teacherAssignments.filter(a => a.status === 'published').map(a => <Card key={a.id}><CardHeader><CardTitle>{a.title}</CardTitle></CardHeader></Card>)}</TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default function AssignmentDashboard({ role }: AssignmentDashboardProps) {
  const [searchParams] = useSearchParams();
  const urlRole = searchParams.get('role') as 'student' | 'teacher' | null;
  const effectiveRole = role || urlRole || 'teacher';
  
  return (
    <AssignmentProvider userRole={effectiveRole}>
      <AssignmentDashboardContent />
    </AssignmentProvider>
  );
}
