import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ArrowLeft, Users, User, CheckCircle } from 'lucide-react';
import { mockStudents, studentSubjectGrades } from '../data/mockStudents';
import { Student, PromotionStatus } from '../types/student';
import { useToast } from '@/hooks/use-toast';
import { Dashboard } from '../components/Dashboard';


const GradesView = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<'class' | 'individual' | null>(null);
  const [selectedClass, setSelectedClass] = useState<string>('JSS 3A');
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [selectedForPromotion, setSelectedForPromotion] = useState<string[]>([]);

  const availableClasses = ['JSS 3A', 'JSS 3B', 'JSS 3C'];
  
  const classStudents = mockStudents.filter(s => s.class_name === selectedClass);
  const individualStudent = mockStudents.find(s => s.student_id === selectedStudent);

  const handleSelectStudent = (studentId: string) => {
    setSelectedForPromotion(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedForPromotion.length === classStudents.length) {
      setSelectedForPromotion([]);
    } else {
      setSelectedForPromotion(classStudents.map(s => s.student_id));
    }
  };

  const handlePromoteSelected = () => {
    toast({
      title: '✓ Students Selected for Promotion',
      description: `${selectedForPromotion.length} student(s) selected. Return to main page to complete promotion.`,
      duration: 3000,
    });
  };

  const subjects = ['Mathematics', 'English', 'Biology', 'Chemistry', 'Physics', 'Economics', 'Government', 'Literature'];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold text-foreground">Student Grades View</h1>
          <p className="text-muted-foreground mt-2">View grades by class or individual student</p>
        </div>

        {!viewMode && (
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mt-12">
            <Card 
              className="p-8 cursor-pointer hover:shadow-card-hover transition-smooth"
              onClick={() => setViewMode('class')}
            >
              <div className="text-center">
                <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">View by Class</h2>
                <p className="text-muted-foreground">See all students and grades in a class</p>
              </div>
            </Card>

            <Card 
              className="p-8 cursor-pointer hover:shadow-card-hover transition-smooth"
              onClick={() => setViewMode('individual')}
            >
              <div className="text-center">
                <div className="inline-flex p-4 rounded-full bg-primary/10 mb-4">
                  <User className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-xl font-semibold mb-2">View Individual Student</h2>
                <p className="text-muted-foreground">See detailed grades for one student</p>
              </div>
            </Card>
          </div>
        )}

        {viewMode === 'class' && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 flex-wrap">
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableClasses.map(cls => (
                    <SelectItem key={cls} value={cls}>{cls}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setViewMode(null)}>
                Change View Mode
              </Button>
              {selectedForPromotion.length > 0 && (
                <Button onClick={handlePromoteSelected} className="ml-auto">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Promote Selected ({selectedForPromotion.length})
                </Button>
              )}
            </div>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">{selectedClass} - All Students</h2>
                <Button variant="outline" size="sm" onClick={handleSelectAll}>
                  {selectedForPromotion.length === classStudents.length ? 'Deselect All' : 'Select All'}
                </Button>
              </div>

              <ScrollArea className="h-[calc(100vh-280px)]">
                <div className="space-y-4 pr-4">
                  {classStudents.map(student => {
                    const grades = studentSubjectGrades[student.student_id] || {};
                    const gradeValues = Object.values(grades).filter(g => typeof g === 'number') as number[];
                    const average = gradeValues.length > 0 
                      ? Math.round(gradeValues.reduce((a, b) => a + b, 0) / gradeValues.length)
                      : student.academic_score;

                    return (
                      <Card key={student.student_id} className="p-4 hover:shadow-card-hover transition-smooth animate-fade-in">
                        <div className="flex items-start gap-4">
                          <Checkbox
                            checked={selectedForPromotion.includes(student.student_id)}
                            onCheckedChange={() => handleSelectStudent(student.student_id)}
                            className="mt-1"
                          />
                          <div className="flex-1 space-y-4">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-semibold text-lg">
                                  {student.first_name} {student.last_name}
                                </h3>
                                <p className="text-sm text-muted-foreground font-mono">{student.student_id}</p>
                              </div>
                              <div className="flex flex-col items-end gap-2">
                                <Badge variant="outline" className="font-semibold">
                                  Avg: {average}%
                                </Badge>
                                {student.promotion_status === 'promoted' && (
                                  <Badge className="bg-success text-success-foreground">Promoted</Badge>
                                )}
                                {student.promotion_status === 'conditional' && (
                                  <Badge className="bg-warning text-warning-foreground">Conditional</Badge>
                                )}
                                {student.promotion_status === 'not_promoted' && (
                                  <Badge variant="secondary">Pending</Badge>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              {subjects.map(subject => (
                                <div key={subject} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                                  <span className="text-sm font-medium text-muted-foreground">{subject}</span>
                                  <span className={`text-lg font-bold ${
                                    (grades[subject] || 0) >= 70 ? 'text-success' :
                                    (grades[subject] || 0) >= 50 ? 'text-warning' :
                                    'text-destructive'
                                  }`}>
                                    {grades[subject] || 'N/A'}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </ScrollArea>
            </Card>
          </div>
        )}

        {viewMode === 'individual' && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 flex-wrap">
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Select a student" />
                </SelectTrigger>
                <SelectContent>
                  {mockStudents.map(student => (
                    <SelectItem key={student.student_id} value={student.student_id}>
                      {student.first_name} {student.last_name} ({student.student_id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={() => setViewMode(null)}>
                Change View Mode
              </Button>
            </div>

            {individualStudent && (
              <Card className="p-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold mb-2">
                    {individualStudent.first_name} {individualStudent.last_name}
                  </h2>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Student ID: {individualStudent.student_id}</span>
                    <span>•</span>
                    <span>Class: {individualStudent.class_name}</span>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <Card className="p-4 bg-primary/5">
                    <div className="text-sm text-muted-foreground mb-1">Academic Score</div>
                    <div className="text-2xl font-bold text-success">{individualStudent.academic_score}%</div>
                  </Card>
                  <Card className="p-4 bg-primary/5">
                    <div className="text-sm text-muted-foreground mb-1">Attendance</div>
                    <div className="text-2xl font-bold text-primary">{individualStudent.attendance_percentage}%</div>
                  </Card>
                  <Card className="p-4 bg-primary/5">
                    <div className="text-sm text-muted-foreground mb-1">Behavior Score</div>
                    <div className="text-2xl font-bold text-warning">{individualStudent.behavioral_score}%</div>
                  </Card>
                  <Card className="p-4 bg-primary/5">
                    <div className="text-sm text-muted-foreground mb-1">Status</div>
                    <div className="mt-2">
                      {individualStudent.promotion_status === 'promoted' && (
                        <Badge className="bg-success text-success-foreground">Promoted</Badge>
                      )}
                      {individualStudent.promotion_status === 'conditional' && (
                        <Badge className="bg-warning text-warning-foreground">Conditional</Badge>
                      )}
                      {individualStudent.promotion_status === 'not_promoted' && (
                        <Badge variant="secondary">Not Promoted</Badge>
                      )}
                    </div>
                  </Card>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Subject Grades</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {subjects.map(subject => {
                      const grade = studentSubjectGrades[individualStudent.student_id]?.[subject] || 'N/A';
                      return (
                        <Card key={subject} className="p-4">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{subject}</span>
                            <span className={`text-2xl font-bold ${
                              typeof grade === 'number' && grade >= 70 ? 'text-success' :
                              typeof grade === 'number' && grade >= 50 ? 'text-warning' :
                              typeof grade === 'number' ? 'text-destructive' : 'text-muted-foreground'
                            }`}>
                              {grade}
                            </span>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>

                {individualStudent.teacher_recommendation && (
                  <div className="mt-6 p-4 bg-muted rounded-lg">
                    <h4 className="font-semibold mb-2">Teacher's Recommendation</h4>
                    <p className="text-muted-foreground italic">"{individualStudent.teacher_recommendation}"</p>
                  </div>
                )}
              </Card>
            )}

            {!individualStudent && (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">Please select a student to view their grades</p>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default GradesView;
