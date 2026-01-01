import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  BookOpen,
  Users,
  Calculator,
  CheckCircle2,
  Clock,
  User,
  FileText,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { currentTeacher, getTeacherClassAssignments } from '../data/teacherData';

interface TeacherDashboardProps {
  onSelectClassForComputation: (classId: string) => void;
  onSelectClassSubject: (classId: string, subjectId: string) => void;
}

export const TeacherDashboard = ({ 
  onSelectClassForComputation,
  onSelectClassSubject,
}: TeacherDashboardProps) => {
  const classAssignments = getTeacherClassAssignments(currentTeacher.id);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);

  const totalSubjects = classAssignments.reduce((sum, c) => sum + c.subjects.length, 0);
  const classTeacherClasses = classAssignments.filter(c => c.isClassTeacher);
  
  const selectedClassData = classAssignments.find(c => c.classId === selectedClass);

  const handleClassSelect = (classId: string) => {
    setSelectedClass(classId);
  };

  const handleBackToClasses = () => {
    setSelectedClass(null);
  };

  const handleSubjectSelect = (subjectId: string) => {
    if (selectedClass) {
      onSelectClassSubject(selectedClass, subjectId);
    }
  };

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

      {/* Classes I Manage (Class Teacher) */}
      {classTeacherClasses.length > 0 && !selectedClass && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold mb-2">Classes I Manage</h3>
            <p className="text-muted-foreground text-sm mb-4">
              As a class teacher, you can compute final results for your class
            </p>
          </div>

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
        </div>
      )}

      {/* All Assigned Classes - For Score Entry */}
      {!selectedClass && (
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold mb-2">Enter Subject Scores</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Select a class to enter test and exam results for subjects you teach
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classAssignments.map((classAssignment) => (
              <Card 
                key={classAssignment.id} 
                className="p-4 hover:border-primary cursor-pointer transition-colors"
                onClick={() => handleClassSelect(classAssignment.classId)}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-bold text-lg">{classAssignment.className}</h4>
                    {classAssignment.isClassTeacher && (
                      <Badge className="bg-purple-100 text-purple-700 mt-1">Class Teacher</Badge>
                    )}
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span>{classAssignment.subjects.length} subjects</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {classAssignment.subjects.slice(0, 3).map((subject) => (
                      <Badge key={subject.subjectId} variant="secondary" className="text-xs">
                        {subject.subjectName}
                      </Badge>
                    ))}
                    {classAssignment.subjects.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{classAssignment.subjects.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Subject Selection View */}
      {selectedClass && selectedClassData && (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" onClick={handleBackToClasses}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Classes
            </Button>
            <div>
              <h3 className="text-lg font-semibold">{selectedClassData.className}</h3>
              <p className="text-muted-foreground text-sm">Select a subject to enter scores</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedClassData.subjects.map((subject) => (
              <Card 
                key={subject.subjectId} 
                className="p-4 hover:border-primary cursor-pointer transition-colors"
                onClick={() => handleSubjectSelect(subject.subjectId)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{subject.subjectName}</h4>
                      <p className="text-xs text-muted-foreground">Click to enter scores</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
