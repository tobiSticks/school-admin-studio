import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GraduationCap, BarChart3, Users, Settings, FileText } from 'lucide-react';
import { ClassSelector } from '../components/ClassSelector';
import { ClassResultView } from '../components/ClassResultView';
import { StudentResultEditor } from '../components/StudentResultEditor';
import { mockClasses, mockStudentResults } from '../data/mockData';

type View = 'classes' | 'class-results' | 'student-result';

const ResultsPortal = () => {
  const [currentView, setCurrentView] = useState<View>('classes');
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [selectedStudentResultId, setSelectedStudentResultId] = useState<string | null>(null);

  const handleSelectClass = (classId: string) => {
    setSelectedClassId(classId);
    setCurrentView('class-results');
  };

  const handleViewStudent = (studentResultId: string) => {
    setSelectedStudentResultId(studentResultId);
    setCurrentView('student-result');
  };

  const handleBackToClasses = () => {
    setSelectedClassId(null);
    setCurrentView('classes');
  };

  const handleBackToClass = () => {
    setSelectedStudentResultId(null);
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
            <nav className="flex gap-2">
              <Button variant="ghost" size="sm" className="gap-2">
                <Settings className="h-4 w-4" />
                Settings
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'classes' && (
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

        {currentView === 'class-results' && selectedClassId && (
          <ClassResultView 
            classId={selectedClassId} 
            onBack={handleBackToClasses}
            onViewStudent={handleViewStudent}
          />
        )}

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
