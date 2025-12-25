import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ArrowLeft,
  Save,
  Download,
  Printer,
  Calculator,
  User,
  Calendar,
  Award,
  TrendingUp,
  CheckCircle2,
  Edit3,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { mockStudentResults, mockSubjects, mockClasses } from '../data/mockData';
import { 
  StudentResult, 
  StudentScore, 
  getGradeFromScore, 
  getGradeColor, 
  getRemarkFromGrade,
  DEFAULT_SCORE_WEIGHTS
} from '../types';

interface StudentResultEditorProps {
  studentResultId: string;
  classId: string;
  onBack: () => void;
}

export const StudentResultEditor = ({ studentResultId, classId, onBack }: StudentResultEditorProps) => {
  const { toast } = useToast();
  
  const students = mockStudentResults[classId] || [];
  const studentData = students.find(s => s.id === studentResultId);
  const classInfo = mockClasses.find(c => c.id === classId);
  
  const [scores, setScores] = useState<StudentScore[]>(studentData?.scores || []);
  const [teacherComment, setTeacherComment] = useState(studentData?.teacherComment || '');
  const [principalComment, setPrincipalComment] = useState(studentData?.principalComment || '');
  const [isEditing, setIsEditing] = useState(false);

  if (!studentData || !classInfo) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">Student result not found</p>
        <Button onClick={onBack} className="mt-4">Go Back</Button>
      </Card>
    );
  }

  // Calculate totals
  const totalObtained = scores.reduce((sum, s) => sum + s.totalScore, 0);
  const totalObtainable = scores.length * 100;
  const averageScore = scores.length > 0 ? totalObtained / scores.length : 0;
  const overallGrade = getGradeFromScore(averageScore);

  const handleScoreChange = (index: number, field: keyof StudentScore, value: number) => {
    const newScores = [...scores];
    const score = { ...newScores[index], [field]: value };
    
    // Recalculate total
    score.totalScore = score.caTest1 + score.caTest2 + score.assignment + score.midTerm + score.examScore;
    score.grade = getGradeFromScore(score.totalScore);
    score.remark = getRemarkFromGrade(score.grade);
    
    newScores[index] = score;
    setScores(newScores);
  };

  const handleSave = () => {
    toast({
      title: 'Results Saved',
      description: `Results for ${studentData.studentName} have been saved successfully.`,
    });
    setIsEditing(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExport = () => {
    toast({
      title: 'Exporting PDF',
      description: 'Student result report is being generated...',
    });
  };

  const getSubjectName = (subjectId: string) => {
    const subject = mockSubjects.find(s => s.id === subjectId);
    return subject?.name || 'Unknown Subject';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Class
          </Button>
          <div>
            <h2 className="text-2xl font-bold">{studentData.studentName}</h2>
            <p className="text-muted-foreground">
              {studentData.admissionNumber} • {classInfo.name} • {studentData.term}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            variant={isEditing ? 'default' : 'outline'} 
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            className="gap-2"
          >
            {isEditing ? <Save className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
            {isEditing ? 'Save Changes' : 'Edit Scores'}
          </Button>
          <Button variant="outline" onClick={handleExport} className="gap-2">
            <Download className="h-4 w-4" />
            Export PDF
          </Button>
          <Button variant="outline" onClick={handlePrint} className="gap-2">
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      {/* Student Info & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">{studentData.studentName}</h3>
              <p className="text-sm text-muted-foreground">{studentData.admissionNumber}</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Class:</span>
              <span className="font-medium">{classInfo.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Position:</span>
              <span className="font-medium">{studentData.position} of {studentData.totalStudents}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Attendance:</span>
              <span className="font-medium">{studentData.attendance}%</span>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
              <Award className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold">Performance Summary</h3>
              <p className="text-sm text-muted-foreground">{studentData.term} {studentData.academicYear}</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Score:</span>
              <span className="font-medium">{totalObtained}/{totalObtainable}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Average:</span>
              <span className="font-bold text-lg">{averageScore.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Grade:</span>
              <Badge className={getGradeColor(overallGrade)}>{overallGrade}</Badge>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold">Quick Stats</h3>
              <p className="text-sm text-muted-foreground">Subject Performance</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subjects Taken:</span>
              <span className="font-medium">{scores.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Passed:</span>
              <span className="font-medium text-green-600">{scores.filter(s => s.totalScore >= 50).length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Failed:</span>
              <span className="font-medium text-red-600">{scores.filter(s => s.totalScore < 50).length}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Score Breakdown Explanation */}
      <Card className="p-4 bg-muted/30">
        <h4 className="font-semibold mb-2">Score Breakdown</h4>
        <div className="flex flex-wrap gap-4 text-sm">
          <span>CA Test 1: <strong>{DEFAULT_SCORE_WEIGHTS.caTest1}%</strong></span>
          <span>CA Test 2: <strong>{DEFAULT_SCORE_WEIGHTS.caTest2}%</strong></span>
          <span>Assignment: <strong>{DEFAULT_SCORE_WEIGHTS.assignment}%</strong></span>
          <span>Mid-Term: <strong>{DEFAULT_SCORE_WEIGHTS.midTerm}%</strong></span>
          <span>Exam: <strong>{DEFAULT_SCORE_WEIGHTS.examScore}%</strong></span>
        </div>
      </Card>

      {/* Subject Scores Table */}
      <Card className="p-4">
        <h3 className="font-semibold text-lg mb-4">Subject Scores</h3>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead className="text-center w-[80px]">CA1 (10)</TableHead>
                <TableHead className="text-center w-[80px]">CA2 (10)</TableHead>
                <TableHead className="text-center w-[80px]">Assign (10)</TableHead>
                <TableHead className="text-center w-[80px]">Mid (20)</TableHead>
                <TableHead className="text-center w-[80px]">Exam (50)</TableHead>
                <TableHead className="text-center w-[80px]">Total</TableHead>
                <TableHead className="text-center w-[60px]">Grade</TableHead>
                <TableHead className="w-[100px]">Remark</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scores.map((score, index) => (
                <TableRow key={score.subjectId}>
                  <TableCell className="font-medium">{getSubjectName(score.subjectId)}</TableCell>
                  <TableCell className="text-center">
                    {isEditing ? (
                      <Input
                        type="number"
                        value={score.caTest1}
                        onChange={(e) => handleScoreChange(index, 'caTest1', Number(e.target.value))}
                        min={0}
                        max={10}
                        className="w-16 h-8 text-center"
                      />
                    ) : score.caTest1}
                  </TableCell>
                  <TableCell className="text-center">
                    {isEditing ? (
                      <Input
                        type="number"
                        value={score.caTest2}
                        onChange={(e) => handleScoreChange(index, 'caTest2', Number(e.target.value))}
                        min={0}
                        max={10}
                        className="w-16 h-8 text-center"
                      />
                    ) : score.caTest2}
                  </TableCell>
                  <TableCell className="text-center">
                    {isEditing ? (
                      <Input
                        type="number"
                        value={score.assignment}
                        onChange={(e) => handleScoreChange(index, 'assignment', Number(e.target.value))}
                        min={0}
                        max={10}
                        className="w-16 h-8 text-center"
                      />
                    ) : score.assignment}
                  </TableCell>
                  <TableCell className="text-center">
                    {isEditing ? (
                      <Input
                        type="number"
                        value={score.midTerm}
                        onChange={(e) => handleScoreChange(index, 'midTerm', Number(e.target.value))}
                        min={0}
                        max={20}
                        className="w-16 h-8 text-center"
                      />
                    ) : score.midTerm}
                  </TableCell>
                  <TableCell className="text-center">
                    {isEditing ? (
                      <Input
                        type="number"
                        value={score.examScore}
                        onChange={(e) => handleScoreChange(index, 'examScore', Number(e.target.value))}
                        min={0}
                        max={50}
                        className="w-16 h-8 text-center"
                      />
                    ) : score.examScore}
                  </TableCell>
                  <TableCell className="text-center font-bold">{score.totalScore}</TableCell>
                  <TableCell className="text-center">
                    <Badge className={getGradeColor(score.grade)}>{score.grade}</Badge>
                  </TableCell>
                  <TableCell className="text-sm">{score.remark}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Comments Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-4">
          <Label htmlFor="teacherComment" className="font-semibold">Class Teacher's Comment</Label>
          <Textarea
            id="teacherComment"
            value={teacherComment}
            onChange={(e) => setTeacherComment(e.target.value)}
            placeholder="Enter class teacher's comment..."
            rows={4}
            className="mt-2"
            disabled={!isEditing}
          />
        </Card>
        <Card className="p-4">
          <Label htmlFor="principalComment" className="font-semibold">Principal's Comment</Label>
          <Textarea
            id="principalComment"
            value={principalComment}
            onChange={(e) => setPrincipalComment(e.target.value)}
            placeholder="Enter principal's comment..."
            rows={4}
            className="mt-2"
            disabled={!isEditing}
          />
        </Card>
      </div>

      {/* Footer Actions */}
      <Card className="p-4 bg-muted/30">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            <p>Last computed: {studentData.computedAt ? new Date(studentData.computedAt).toLocaleString() : 'Not computed'}</p>
            <p>Computed by: {studentData.computedBy || 'N/A'}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
              <CheckCircle2 className="h-4 w-4" />
              Approve Result
            </Button>
            <Button className="gap-2">
              <Calculator className="h-4 w-4" />
              Recalculate
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};
