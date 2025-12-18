import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Monitor, Plus, GraduationCap, Users } from 'lucide-react';
import { CBTProvider, useCBT } from '../contexts/CBTContext';
import { CBTStats } from '../components/CBTStats';
import { ExamCard } from '../components/ExamCard';
import { CreateExamForm } from '../components/CreateExamForm';
import { ExamInterface } from '../components/ExamInterface';
import { SubmissionsList } from '../components/SubmissionsList';
import { ExamResults } from '../components/ExamResults';
import { CBTExam } from '../types';
import { toast } from 'sonner';

function CBTDashboard() {
  const { exams, currentUserRole, currentUserId, currentUserClass, startExam, getStudentSubmission, deleteExam } = useCBT();
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'create' | 'exam' | 'submissions' | 'results'>('dashboard');
  const [selectedExam, setSelectedExam] = useState<CBTExam | null>(null);
  const [roleView, setRoleView] = useState<'student' | 'teacher'>('teacher');

  const handleStartExam = (exam: CBTExam) => {
    startExam(exam.id);
    setSelectedExam(exam);
    setActiveTab('exam');
  };

  const handleViewSubmissions = (exam: CBTExam) => {
    setSelectedExam(exam);
    setActiveTab('submissions');
  };

  const handleViewResults = (exam: CBTExam) => {
    setSelectedExam(exam);
    setActiveTab('results');
  };

  const handleDeleteExam = (examId: string) => {
    deleteExam(examId);
    toast.success('Exam deleted successfully');
  };

  const filteredExams = roleView === 'student' 
    ? exams.filter(e => e.class === currentUserClass && ['active', 'scheduled'].includes(e.status))
    : exams;

  if (activeTab === 'create') {
    return <CreateExamForm onBack={() => setActiveTab('dashboard')} />;
  }

  if (activeTab === 'exam' && selectedExam) {
    return (
      <ExamInterface 
        exam={selectedExam} 
        onComplete={() => {
          setActiveTab('dashboard');
          setSelectedExam(null);
        }} 
      />
    );
  }

  if (activeTab === 'submissions' && selectedExam) {
    return <SubmissionsList exam={selectedExam} onBack={() => setActiveTab('dashboard')} />;
  }

  if (activeTab === 'results' && selectedExam) {
    const submission = getStudentSubmission(selectedExam.id, currentUserId);
    if (submission) {
      return <ExamResults exam={selectedExam} submission={submission} onBack={() => setActiveTab('dashboard')} />;
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Monitor className="h-8 w-8 text-primary" />
            CBT Examination Center
          </h1>
          <p className="text-muted-foreground mt-1">Computer-Based Testing Module for Nigerian Schools</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Role Switcher for Demo */}
          <Tabs value={roleView} onValueChange={(v) => setRoleView(v as 'student' | 'teacher')}>
            <TabsList>
              <TabsTrigger value="teacher" className="gap-2">
                <Users className="h-4 w-4" />
                Teacher
              </TabsTrigger>
              <TabsTrigger value="student" className="gap-2">
                <GraduationCap className="h-4 w-4" />
                Student
              </TabsTrigger>
            </TabsList>
          </Tabs>
          
          {roleView === 'teacher' && (
            <Button onClick={() => setActiveTab('create')} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Exam
            </Button>
          )}
        </div>
      </div>

      {/* Stats */}
      <CBTStats />

      {/* Exam List */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          {roleView === 'student' ? 'Available Exams' : 'All Exams'}
        </h2>
        
        {filteredExams.length === 0 ? (
          <div className="text-center py-12 bg-muted/30 rounded-lg">
            <Monitor className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No exams available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExams.map((exam) => (
              <ExamCard
                key={exam.id}
                exam={exam}
                userRole={roleView}
                submission={getStudentSubmission(exam.id, currentUserId)}
                onStart={() => handleStartExam(exam)}
                onView={() => handleViewResults(exam)}
                onEdit={() => toast.info('Edit functionality coming soon')}
                onDelete={() => handleDeleteExam(exam.id)}
                onViewSubmissions={() => handleViewSubmissions(exam)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CBTModule() {
  return (
    <CBTProvider>
      <div className="container mx-auto px-4 py-6">
        <CBTDashboard />
      </div>
    </CBTProvider>
  );
}
