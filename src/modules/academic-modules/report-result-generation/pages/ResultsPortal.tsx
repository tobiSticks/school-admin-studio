import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GraduationCap, BarChart3, Users, Settings, FileText, UserCog, BookOpen } from 'lucide-react';
import { ClassSelector } from '../components/ClassSelector';
import { ClassResultView } from '../components/ClassResultView';
import { StudentResultEditor } from '../components/StudentResultEditor';
import { TeacherDashboard } from '../components/TeacherDashboard';
import { TeacherScoreEntry } from '../components/TeacherScoreEntry';
import { mockClasses, mockStudentResults } from '../data/mockData';
import { currentTeacher } from '../data/teacherData';

type View = 'portal-home' | 'classes' | 'class-results' | 'student-result' | 'teacher-score-entry';
type UserRole = 'admin' | 'teacher';

const ResultsPortal = () => {
  const [currentView, setCurrentView] = useState<View>('portal-home');
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [selectedStudentResultId, setSelectedStudentResultId] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<UserRole>('teacher');

  const handleSelectClass = (classId: string) => {
    setSelectedClassId(classId);
    setCurrentView('class-results');
  };

  const handleViewStudent = (studentResultId: string) => {
    setSelectedStudentResultId(studentResultId);
    setCurrentView('student-result');
  };

  const handleBackToPortal = () => {
    setSelectedClassId(null);
    setSelectedSubjectId(null);
    setSelectedStudentResultId(null);
    setCurrentView('portal-home');
  };

  const handleBackToClasses = () => {
    setSelectedClassId(null);
    setCurrentView('classes');
  };

  const handleBackToClass = () => {
    setSelectedStudentResultId(null);
    setCurrentView('class-results');
  };

  const handleSelectClassSubject = (classId: string, subjectId: string) => {
    setSelectedClassId(classId);
    setSelectedSubjectId(subjectId);
    setCurrentView('teacher-score-entry');
  };

  const handleSelectClassForComputation = (classId: string) => {
    setSelectedClassId(classId);
    setCurrentView('class-results');
  };

  // Stats
  const totalClasses = mockClasses.length;
  const totalStudents = mockClasses.reduce((sum, c) => sum + c.totalStudents, 0);
  const computedClasses = 3; // Mock
  const pendingClasses = totalClasses - computedClasses;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Result & Report Portal</h1>
                <p className="text-xs text-muted-foreground">First Term 2024/2025</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Role Switcher for demo */}
              <div className="flex items-center gap-2 mr-4 border rounded-lg p-1">
                <Button 
                  variant={userRole === 'teacher' ? 'default' : 'ghost'} 
                  size="sm"
                  onClick={() => { setUserRole('teacher'); handleBackToPortal(); }}
                  className="gap-1"
                >
                  <BookOpen className="h-4 w-4" />
                  Teacher
                </Button>
                <Button 
                  variant={userRole === 'admin' ? 'default' : 'ghost'} 
                  size="sm"
                  onClick={() => { setUserRole('admin'); setCurrentView('classes'); }}
                  className="gap-1"
                >
                  <UserCog className="h-4 w-4" />
                  Admin
                </Button>
              </div>
              <Button variant="ghost" size="sm" className="gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Teacher View - Portal Home */}
        {userRole === 'teacher' && currentView === 'portal-home' && (
          <TeacherDashboard 
            onSelectClassSubject={handleSelectClassSubject}
            onSelectClassForComputation={handleSelectClassForComputation}
          />
        )}

        {/* Teacher Score Entry View */}
        {currentView === 'teacher-score-entry' && selectedClassId && selectedSubjectId && (
          <TeacherScoreEntry 
            classId={selectedClassId}
            subjectId={selectedSubjectId}
            onBack={handleBackToPortal}
          />
        )}

        {/* Admin View - Class Selection */}
        {userRole === 'admin' && currentView === 'classes' && (
          <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Classes</p>
                    <p className="text-2xl font-bold">{totalClasses}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Students</p>
                    <p className="text-2xl font-bold">{totalStudents}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                    <BarChart3 className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Computed</p>
                    <p className="text-2xl font-bold">{computedClasses}</p>
                  </div>
                </div>
              </Card>
              <Card className="p-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                    <FileText className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Pending</p>
                    <p className="text-2xl font-bold">{pendingClasses}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Class Selection */}
            <div>
              <h2 className="text-2xl font-bold mb-2">Select a Class</h2>
              <p className="text-muted-foreground mb-6">Choose a class to compute or view results</p>
              <ClassSelector onSelectClass={handleSelectClass} selectedClassId={selectedClassId || undefined} />
            </div>
          </div>
        )}

        {/* Class Results View (shared by both roles) */}
        {currentView === 'class-results' && selectedClassId && (
          <ClassResultView 
            classId={selectedClassId} 
            onBack={userRole === 'admin' ? handleBackToClasses : handleBackToPortal}
            onViewStudent={handleViewStudent}
          />
        )}

        {/* Student Result Editor (shared by both roles) */}
        {currentView === 'student-result' && selectedClassId && selectedStudentResultId && (
          <StudentResultEditor 
            studentResultId={selectedStudentResultId}
            classId={selectedClassId}
            onBack={handleBackToClass}
          />
        )}
      </main>
    </div>
  );
};

export default ResultsPortal;
