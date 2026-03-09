import { useState, useEffect } from 'react';
import { AssignmentProvider, useAssignment } from '../contexts/AssignmentContext';
import { StudentAssignmentList } from '../components/StudentAssignmentList';
import { AssignmentAttempt } from '../components/AssignmentAttempt';
import { SubmissionView } from '../components/SubmissionView';
import { TeacherCreateAssignment } from '../components/TeacherCreateAssignment';
import { TeacherSubmissionsList } from '../components/TeacherSubmissionsList';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Plus, BookOpen, Users, Clock, CheckCircle, Eye, Search, MoreVertical, Edit, Trash2, Copy, Lock, Unlock } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAssignmentQuestions, useStudentSubmission, startAssignment as startAssignmentFn, updateAssignment, deleteAssignment, duplicateAssignment } from '../hooks/useAssignments';
import { NIGERIAN_SUBJECTS, TERMS, ASSIGNMENT_CATEGORIES, Assignment } from '../types';

interface AssignmentDashboardProps {
  role?: 'student' | 'teacher';
}

type ViewState =
  | { type: 'list' }
  | { type: 'attempt'; assignmentId: string }
  | { type: 'view-submission'; assignmentId: string }
  | { type: 'create' }
  | { type: 'edit'; assignment: Assignment }
  | { type: 'teacher-submissions'; assignmentId: string };

function StudentAttemptWrapper({ assignment, onBack }: { assignment: Assignment; onBack: () => void }) {
  const [userId, setUserId] = useState('');
  const [userName, setUserName] = useState('');
  const { questions } = useAssignmentQuestions(assignment.id);
  const { submission, refetch } = useStudentSubmission(assignment.id, userId);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        const { data: profile } = await supabase.from('profiles').select('full_name').eq('user_id', user.id).maybeSingle();
        setUserName(profile?.full_name || '');
      }
    })();
  }, []);

  useEffect(() => {
    if (userId && !submission) {
      (async () => {
        try {
          await startAssignmentFn(assignment.id, assignment.school_id, userId, userName, '');
          refetch();
        } catch (err) { console.error(err); }
      })();
    }
  }, [userId, submission, assignment, userName, refetch]);

  if (!submission || questions.length === 0) {
    return <div className="flex items-center justify-center py-12 text-muted-foreground">Loading assignment...</div>;
  }

  return <AssignmentAttempt assignment={assignment} submission={submission} questions={questions} onBack={onBack} />;
}

function StudentViewWrapper({ assignment, onBack }: { assignment: Assignment; onBack: () => void }) {
  const [userId, setUserId] = useState('');
  const { questions } = useAssignmentQuestions(assignment.id);
  const { submission } = useStudentSubmission(assignment.id, userId);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setUserId(user.id);
    })();
  }, []);

  if (!submission || questions.length === 0) {
    return <div className="flex items-center justify-center py-12 text-muted-foreground">Loading...</div>;
  }

  return <SubmissionView assignment={assignment} submission={submission} questions={questions} onBack={onBack} />;
}

function AssignmentDashboardContent() {
  const { assignments, loading, schoolId, refetchAssignments } = useAssignment();
  const [view, setView] = useState<ViewState>({ type: 'list' });
  const [userRole, setUserRole] = useState<'student' | 'teacher'>('teacher');
  const [userId, setUserId] = useState('');
  const [userName, setUserName] = useState('');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterTerm, setFilterTerm] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Assignment | null>(null);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        const { data: profile } = await supabase.from('profiles').select('full_name').eq('user_id', user.id).maybeSingle();
        setUserName(profile?.full_name || 'Teacher');
        const { data: roles } = await supabase.rpc('get_user_portal_roles', { _user_id: user.id });
        if (roles && (roles as string[]).includes('student')) {
          setUserRole('student');
        }
      }
    })();
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteAssignment(deleteTarget.id);
      toast.success('Assignment deleted.');
      refetchAssignments();
    } catch (err: any) {
      toast.error('Failed to delete: ' + err.message);
    }
    setDeleteTarget(null);
  };

  const handleDuplicate = async (assignment: Assignment) => {
    try {
      await duplicateAssignment(assignment, schoolId!, userId, userName);
      toast.success('Assignment duplicated as draft.');
      refetchAssignments();
    } catch (err: any) {
      toast.error('Failed to duplicate: ' + err.message);
    }
  };

  const handleToggleStatus = async (assignment: Assignment) => {
    const newStatus = assignment.status === 'closed' ? 'published' : 'closed';
    try {
      await updateAssignment(assignment.id, { status: newStatus });
      toast.success(`Assignment ${newStatus === 'closed' ? 'closed' : 'reopened'}.`);
      refetchAssignments();
    } catch (err: any) {
      toast.error('Failed to update: ' + err.message);
    }
  };

  // Student views
  if (userRole === 'student') {
    if (view.type === 'attempt') {
      const assignment = assignments.find(a => a.id === view.assignmentId);
      if (assignment) return <div className="min-h-screen bg-background p-6"><StudentAttemptWrapper assignment={assignment} onBack={() => setView({ type: 'list' })} /></div>;
    }
    if (view.type === 'view-submission') {
      const assignment = assignments.find(a => a.id === view.assignmentId);
      if (assignment) return <div className="min-h-screen bg-background p-6"><StudentViewWrapper assignment={assignment} onBack={() => setView({ type: 'list' })} /></div>;
    }
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-xl p-6 mb-8 shadow-lg">
            <h1 className="text-2xl font-bold mb-2">My Assignments</h1>
            <p className="opacity-90">Complete your assignments on time. The timer starts when you click "Start".</p>
          </div>
          <StudentAssignmentList
            onStartAssignment={(id) => setView({ type: 'attempt', assignmentId: id })}
            onViewSubmission={(id) => setView({ type: 'view-submission', assignmentId: id })}
          />
        </div>
      </div>
    );
  }

  // Teacher views
  if (view.type === 'create') return <div className="min-h-screen bg-background p-6"><TeacherCreateAssignment onBack={() => setView({ type: 'list' })} /></div>;
  if (view.type === 'edit') return <div className="min-h-screen bg-background p-6"><TeacherCreateAssignment onBack={() => setView({ type: 'list' })} editAssignment={view.assignment} /></div>;
  if (view.type === 'teacher-submissions') {
    const assignment = assignments.find(a => a.id === view.assignmentId);
    if (assignment) return <div className="min-h-screen bg-background p-6"><TeacherSubmissionsList assignment={assignment} onBack={() => setView({ type: 'list' })} /></div>;
  }

  // Filter assignments
  let filtered = assignments.filter(a => a.teacher_id === userId || a.created_by === userId);
  if (filterSubject !== 'all') filtered = filtered.filter(a => a.subject === filterSubject);
  if (filterCategory !== 'all') filtered = filtered.filter(a => a.category === filterCategory);
  if (filterTerm !== 'all') filtered = filtered.filter(a => a.term === filterTerm);
  if (searchQuery) filtered = filtered.filter(a => a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.subject.toLowerCase().includes(searchQuery.toLowerCase()));

  const publishedCount = filtered.filter(a => a.status === 'published').length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-xl p-6 mb-8 shadow-lg flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">Assignment Management</h1>
            <p className="opacity-90">Create homework, classwork, tests, and projects for your students.</p>
          </div>
          <Button variant="secondary" onClick={() => setView({ type: 'create' })} className="gap-2">
            <Plus className="h-4 w-4" />Create Assignment
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card><CardContent className="pt-4 flex items-center gap-3"><div className="p-2 bg-primary/10 rounded-lg"><BookOpen className="h-5 w-5 text-primary" /></div><div><div className="text-2xl font-bold">{filtered.length}</div><div className="text-xs text-muted-foreground">Total</div></div></CardContent></Card>
          <Card><CardContent className="pt-4 flex items-center gap-3"><div className="p-2 bg-green-100 rounded-lg"><CheckCircle className="h-5 w-5 text-green-600" /></div><div><div className="text-2xl font-bold">{publishedCount}</div><div className="text-xs text-muted-foreground">Published</div></div></CardContent></Card>
          <Card><CardContent className="pt-4 flex items-center gap-3"><div className="p-2 bg-yellow-100 rounded-lg"><Clock className="h-5 w-5 text-yellow-600" /></div><div><div className="text-2xl font-bold">{filtered.filter(a => a.status === 'draft').length}</div><div className="text-xs text-muted-foreground">Drafts</div></div></CardContent></Card>
          <Card><CardContent className="pt-4 flex items-center gap-3"><div className="p-2 bg-red-100 rounded-lg"><Lock className="h-5 w-5 text-red-600" /></div><div><div className="text-2xl font-bold">{filtered.filter(a => a.status === 'closed').length}</div><div className="text-xs text-muted-foreground">Closed</div></div></CardContent></Card>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search assignments..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={filterSubject} onValueChange={setFilterSubject}>
            <SelectTrigger className="w-[180px]"><SelectValue placeholder="Subject" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {NIGERIAN_SUBJECTS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {ASSIGNMENT_CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterTerm} onValueChange={setFilterTerm}>
            <SelectTrigger className="w-[150px]"><SelectValue placeholder="Term" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Terms</SelectItem>
              {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Assignment List */}
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading assignments...</div>
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No assignments found. Create your first one!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filtered.map(a => (
              <Card key={a.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex justify-between">
                    <div>
                      <CardTitle className="text-lg">{a.title}</CardTitle>
                      <CardDescription className="flex items-center gap-2">
                        {a.subject} • {a.class_level}
                        <Badge variant="outline" className="capitalize">{a.category}</Badge>
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={a.status === 'published' ? 'default' : a.status === 'closed' ? 'destructive' : 'secondary'}>{a.status}</Badge>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setView({ type: 'teacher-submissions', assignmentId: a.id })}>
                            <Eye className="h-4 w-4 mr-2" />View Submissions
                          </DropdownMenuItem>
                          {a.status === 'draft' && (
                            <DropdownMenuItem onClick={() => setView({ type: 'edit', assignment: a })}>
                              <Edit className="h-4 w-4 mr-2" />Edit
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => handleDuplicate(a)}>
                            <Copy className="h-4 w-4 mr-2" />Duplicate
                          </DropdownMenuItem>
                          {a.status !== 'draft' && (
                            <DropdownMenuItem onClick={() => handleToggleStatus(a)}>
                              {a.status === 'closed' ? <Unlock className="h-4 w-4 mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
                              {a.status === 'closed' ? 'Reopen' : 'Close'}
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => setDeleteTarget(a)} className="text-destructive">
                            <Trash2 className="h-4 w-4 mr-2" />Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-3">
                    <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{a.duration_minutes} min</span>
                    <span>{a.total_marks} marks</span>
                    <span>{a.term}</span>
                    <span className="ml-auto">Due: {format(new Date(a.due_date), 'MMM dd, yyyy')}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Assignment?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete "{deleteTarget?.title}" and all related submissions and questions. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function AssignmentDashboard({ role }: AssignmentDashboardProps) {
  return (
    <AssignmentProvider>
      <AssignmentDashboardContent />
    </AssignmentProvider>
  );
}
