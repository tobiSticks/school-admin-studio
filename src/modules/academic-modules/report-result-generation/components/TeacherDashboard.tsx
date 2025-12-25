import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BookOpen,
  Users,
  Calculator,
  CheckCircle2,
  Clock,
  ChevronRight,
  User,
  FileText,
} from 'lucide-react';
import { currentTeacher, getTeacherClassAssignments, mockTeacherSubjectAssignments } from '../data/teacherData';
import { TeacherClassAssignment } from '../types/teacher';

interface TeacherDashboardProps {
  onSelectClassSubject: (classId: string, subjectId: string) => void;
  onSelectClassForComputation: (classId: string) => void;
}

export const TeacherDashboard = ({ 
  onSelectClassSubject,
  onSelectClassForComputation,
}: TeacherDashboardProps) => {
  const [activeTab, setActiveTab] = useState('my-classes');
  
  const classAssignments = getTeacherClassAssignments(currentTeacher.id);
  
  // Mock score entry status
  const getScoreStatus = (classId: string, subjectId: string): 'complete' | 'partial' | 'pending' => {
    const random = Math.random();
    if (random > 0.7) return 'complete';
    if (random > 0.4) return 'partial';
    return 'pending';
  };

  const getStatusBadge = (status: 'complete' | 'partial' | 'pending') => {
    switch (status) {
      case 'complete':
        return <Badge className="bg-green-100 text-green-700">Complete</Badge>;
      case 'partial':
        return <Badge className="bg-yellow-100 text-yellow-700">In Progress</Badge>;
      case 'pending':
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  const totalSubjects = classAssignments.reduce((sum, c) => sum + c.subjects.length, 0);
  const classTeacherClasses = classAssignments.filter(c => c.isClassTeacher);

  return (
    <div className="space-y-6">
      {/* Teacher Info Header */}
      <Card className="p-6 bg-gradient-to-r from-primary/10 to-primary/5">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center">
            <User className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{currentTeacher.name}</h2>
            <p className="text-muted-foreground">{currentTeacher.staffId} • {currentTeacher.role.replace('_', ' ').toUpperCase()}</p>
          </div>
        </div>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">My Subjects</p>
              <p className="text-2xl font-bold">{totalSubjects}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Classes Assigned</p>
              <p className="text-2xl font-bold">{classAssignments.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
              <FileText className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Class Teacher</p>
              <p className="text-2xl font-bold">{classTeacherClasses.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Scores Entered</p>
              <p className="text-2xl font-bold">65%</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs for different views */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="my-classes">Enter Subject Scores</TabsTrigger>
          <TabsTrigger value="class-teacher">Class Teacher View</TabsTrigger>
        </TabsList>

        {/* Subject Score Entry Tab */}
        <TabsContent value="my-classes" className="mt-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">My Subject Assignments</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Select a class and subject to enter student scores
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {classAssignments.map((classAssignment) => (
                <Card key={classAssignment.id} className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-bold text-lg">{classAssignment.className}</h4>
                      {classAssignment.isClassTeacher && (
                        <Badge variant="secondary" className="mt-1">Class Teacher</Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {classAssignment.subjects.map((subject) => {
                      const status = getScoreStatus(classAssignment.classId, subject.subjectId);
                      return (
                        <div
                          key={subject.subjectId}
                          className="flex items-center justify-between p-2 rounded-lg bg-muted/50 hover:bg-muted cursor-pointer transition-colors"
                          onClick={() => onSelectClassSubject(classAssignment.classId, subject.subjectId)}
                        >
                          <div className="flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">{subject.subjectName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusBadge(status)}
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </Card>
              ))}
            </div>

            {classAssignments.length === 0 && (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No subject assignments found</p>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Class Teacher Tab */}
        <TabsContent value="class-teacher" className="mt-6">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Classes I Manage</h3>
              <p className="text-muted-foreground text-sm mb-4">
                As a class teacher, you can compute final results for your class
              </p>
            </div>

            {classTeacherClasses.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {classTeacherClasses.map((classAssignment) => (
                  <Card key={classAssignment.id} className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-bold text-lg">{classAssignment.className}</h4>
                        <Badge className="bg-purple-100 text-purple-700 mt-1">Class Teacher</Badge>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                        <span>{classAssignment.subjects.length} subjects assigned</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-yellow-500" />
                        <span className="text-muted-foreground">Awaiting all subject scores</span>
                      </div>
                    </div>

                    <Button 
                      className="w-full gap-2"
                      onClick={() => onSelectClassForComputation(classAssignment.classId)}
                    >
                      <Calculator className="h-4 w-4" />
                      Compute Class Results
                    </Button>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">You are not assigned as a class teacher for any class</p>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
