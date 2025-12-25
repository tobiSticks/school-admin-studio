import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import {
  Calculator,
  CheckCircle2,
  Download,
  FileText,
  Printer,
  Users,
  TrendingUp,
  Award,
  ArrowLeft,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { mockClasses, mockStudentResults, mockSubjects } from '../data/mockData';
import { StudentResult, getGradeColor, getGradeFromScore } from '../types';

interface ClassResultViewProps {
  classId: string;
  onBack: () => void;
  onViewStudent: (studentId: string) => void;
}

export const ClassResultView = ({ classId, onBack, onViewStudent }: ClassResultViewProps) => {
  const { toast } = useToast();
  const [isComputing, setIsComputing] = useState(false);
  const [computedResults, setComputedResults] = useState<StudentResult[]>([]);
  
  const classInfo = mockClasses.find(c => c.id === classId);
  const students = mockStudentResults[classId] || [];
  const displayResults = computedResults.length > 0 ? computedResults : students;

  // Calculate class statistics
  const classAverage = displayResults.length > 0
    ? displayResults.reduce((sum, s) => sum + s.averageScore, 0) / displayResults.length
    : 0;
  const highestScore = displayResults.length > 0
    ? Math.max(...displayResults.map(s => s.averageScore))
    : 0;
  const lowestScore = displayResults.length > 0
    ? Math.min(...displayResults.map(s => s.averageScore))
    : 0;
  const passRate = displayResults.length > 0
    ? (displayResults.filter(s => s.averageScore >= 50).length / displayResults.length) * 100
    : 0;

  const handleComputeResults = async () => {
    setIsComputing(true);
    
    // Simulate computation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Update all students to computed status
    const computed = students.map(student => ({
      ...student,
      status: 'computed' as const,
      computedAt: new Date().toISOString(),
      computedBy: 'Admin User',
    }));
    
    setComputedResults(computed);
    setIsComputing(false);
    
    toast({
      title: 'Results Computed',
      description: `Successfully computed results for ${students.length} students in ${classInfo?.name}`,
    });
  };

  const handleExportPDF = () => {
    toast({
      title: 'Exporting PDF',
      description: 'Class result report is being generated...',
    });
  };

  if (!classInfo) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">Class not found</p>
        <Button onClick={onBack} className="mt-4">Go Back</Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Classes
          </Button>
          <div>
            <h2 className="text-2xl font-bold">{classInfo.name} Results</h2>
            <p className="text-muted-foreground">{classInfo.classTeacher} • First Term 2024/2025</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={handleComputeResults} 
            disabled={isComputing}
            className="gap-2"
          >
            {isComputing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Calculator className="h-4 w-4" />
            )}
            {isComputing ? 'Computing...' : 'Compute Results'}
          </Button>
          <Button variant="outline" onClick={handleExportPDF} className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Students</p>
              <p className="text-2xl font-bold">{displayResults.length}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Class Average</p>
              <p className="text-2xl font-bold">{classAverage.toFixed(1)}%</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
              <Award className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Highest Score</p>
              <p className="text-2xl font-bold">{highestScore.toFixed(1)}%</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-orange-600 rotate-180" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Lowest Score</p>
              <p className="text-2xl font-bold">{lowestScore.toFixed(1)}%</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pass Rate</p>
              <p className="text-2xl font-bold">{passRate.toFixed(1)}%</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Pass Rate Progress */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Overall Pass Rate</span>
          <span className="text-sm text-muted-foreground">{passRate.toFixed(1)}%</span>
        </div>
        <Progress value={passRate} className="h-3" />
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span>{displayResults.filter(s => s.averageScore >= 50).length} students passed</span>
          <span>{displayResults.filter(s => s.averageScore < 50).length} students failed</span>
        </div>
      </Card>

      {/* Student Results Table */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">Student Results</h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2">
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <FileText className="h-4 w-4" />
              Broadsheet
            </Button>
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[60px]">Pos</TableHead>
                <TableHead>Student Name</TableHead>
                <TableHead>Admission No.</TableHead>
                <TableHead className="text-center">Subjects</TableHead>
                <TableHead className="text-center">Total</TableHead>
                <TableHead className="text-center">Average</TableHead>
                <TableHead className="text-center">Grade</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="w-[100px]">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayResults.sort((a, b) => a.position - b.position).map((student) => {
                const grade = getGradeFromScore(student.averageScore);
                const gradeColor = getGradeColor(grade);

                return (
                  <TableRow key={student.id}>
                    <TableCell className="font-bold">{student.position}</TableCell>
                    <TableCell className="font-medium">{student.studentName}</TableCell>
                    <TableCell className="text-muted-foreground">{student.admissionNumber}</TableCell>
                    <TableCell className="text-center">{student.scores.length}</TableCell>
                    <TableCell className="text-center">{student.totalObtained}/{student.totalObtainable}</TableCell>
                    <TableCell className="text-center font-semibold">{student.averageScore.toFixed(1)}%</TableCell>
                    <TableCell className="text-center">
                      <Badge className={gradeColor}>{grade}</Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant={student.status === 'computed' ? 'default' : 'outline'}>
                        {student.status === 'computed' ? 'Computed' : 'Pending'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => onViewStudent(student.id)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
};
