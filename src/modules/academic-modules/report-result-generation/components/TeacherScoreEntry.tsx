import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
  CheckCircle2,
  Loader2,
  BookOpen,
  Users,
  Calculator,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { mockClasses, mockSubjects, mockStudentResults } from '../data/mockData';
import { currentTeacher } from '../data/teacherData';
import { ScoreEntry } from '../types/teacher';
import { getGradeFromScore, getGradeColor } from '../types';

interface TeacherScoreEntryProps {
  classId: string;
  subjectId: string;
  onBack: () => void;
}

export const TeacherScoreEntry = ({ classId, subjectId, onBack }: TeacherScoreEntryProps) => {
  const { toast } = useToast();
  const classInfo = mockClasses.find(c => c.id === classId);
  const subjectInfo = mockSubjects.find(s => s.id === subjectId);
  const students = mockStudentResults[classId] || [];

  // Initialize scores from existing data
  const initialScores: ScoreEntry[] = students.map(student => {
    const existingScore = student.scores.find(s => s.subjectId === subjectId);
    return {
      studentId: student.studentId,
      studentName: student.studentName,
      admissionNumber: student.admissionNumber,
      caTest1: existingScore?.caTest1 || 0,
      caTest2: existingScore?.caTest2 || 0,
      assignment: existingScore?.assignment || 0,
      midTerm: existingScore?.midTerm || 0,
      examScore: existingScore?.examScore || 0,
      totalScore: existingScore?.totalScore || 0,
      isSaved: !!existingScore,
    };
  });

  const [scores, setScores] = useState<ScoreEntry[]>(initialScores);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const handleScoreChange = (studentIndex: number, field: keyof ScoreEntry, value: number) => {
    const newScores = [...scores];
    const score = { ...newScores[studentIndex], [field]: value };
    
    // Recalculate total
    score.totalScore = score.caTest1 + score.caTest2 + score.assignment + score.midTerm + score.examScore;
    score.isSaved = false;
    
    newScores[studentIndex] = score;
    setScores(newScores);
    setHasChanges(true);
  };

  const handleSaveAll = async () => {
    setIsSaving(true);
    
    // Simulate saving
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const newScores = scores.map(s => ({ ...s, isSaved: true }));
    setScores(newScores);
    setIsSaving(false);
    setHasChanges(false);
    
    toast({
      title: 'Scores Saved',
      description: `Successfully saved ${subjectInfo?.name} scores for ${classInfo?.name}`,
    });
  };

  const handleSaveStudent = async (index: number) => {
    const newScores = [...scores];
    newScores[index] = { ...newScores[index], isSaved: true };
    setScores(newScores);
    
    toast({
      title: 'Score Saved',
      description: `Saved score for ${scores[index].studentName}`,
    });
  };

  if (!classInfo || !subjectInfo) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">Class or subject not found</p>
        <Button onClick={onBack} className="mt-4">Go Back</Button>
      </Card>
    );
  }

  // Calculate progress
  const savedCount = scores.filter(s => s.isSaved && s.totalScore > 0).length;
  const progressPercent = (savedCount / scores.length) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h2 className="text-2xl font-bold">{subjectInfo.name}</h2>
            <p className="text-muted-foreground">
              {classInfo.name} • First Term 2024/2025 • {currentTeacher.name}
            </p>
          </div>
        </div>
        <Button 
          onClick={handleSaveAll} 
          disabled={isSaving || !hasChanges}
          className="gap-2"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {isSaving ? 'Saving...' : 'Save All Scores'}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Subject</p>
              <p className="font-bold">{subjectInfo.code}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Students</p>
              <p className="font-bold">{scores.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Saved</p>
              <p className="font-bold">{savedCount}/{scores.length}</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
              <Calculator className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Class Average</p>
              <p className="font-bold">
                {scores.length > 0 
                  ? (scores.reduce((sum, s) => sum + s.totalScore, 0) / scores.length).toFixed(1)
                  : '0'}%
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Progress Bar */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">Score Entry Progress</span>
          <span className="text-sm text-muted-foreground">{progressPercent.toFixed(0)}%</span>
        </div>
        <Progress value={progressPercent} className="h-3" />
      </Card>

      {/* Score Entry Table */}
      <Card className="p-4">
        <h3 className="font-semibold text-lg mb-4">Enter Student Scores</h3>
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">S/N</TableHead>
                <TableHead className="min-w-[180px]">Student Name</TableHead>
                <TableHead>Adm. No.</TableHead>
                <TableHead className="text-center w-[80px]">CA1 (10)</TableHead>
                <TableHead className="text-center w-[80px]">CA2 (10)</TableHead>
                <TableHead className="text-center w-[80px]">Assign (10)</TableHead>
                <TableHead className="text-center w-[80px]">Mid (20)</TableHead>
                <TableHead className="text-center w-[80px]">Exam (50)</TableHead>
                <TableHead className="text-center w-[70px]">Total</TableHead>
                <TableHead className="text-center w-[60px]">Grade</TableHead>
                <TableHead className="text-center w-[80px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scores.map((score, index) => {
                const grade = getGradeFromScore(score.totalScore);
                const gradeColor = getGradeColor(grade);
                
                return (
                  <TableRow key={score.studentId}>
                    <TableCell className="font-medium">{index + 1}</TableCell>
                    <TableCell className="font-medium">{score.studentName}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{score.admissionNumber}</TableCell>
                    <TableCell className="text-center">
                      <Input
                        type="number"
                        value={score.caTest1 || ''}
                        onChange={(e) => handleScoreChange(index, 'caTest1', Math.min(10, Math.max(0, Number(e.target.value))))}
                        min={0}
                        max={10}
                        className="w-16 h-8 text-center mx-auto"
                        placeholder="0"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Input
                        type="number"
                        value={score.caTest2 || ''}
                        onChange={(e) => handleScoreChange(index, 'caTest2', Math.min(10, Math.max(0, Number(e.target.value))))}
                        min={0}
                        max={10}
                        className="w-16 h-8 text-center mx-auto"
                        placeholder="0"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Input
                        type="number"
                        value={score.assignment || ''}
                        onChange={(e) => handleScoreChange(index, 'assignment', Math.min(10, Math.max(0, Number(e.target.value))))}
                        min={0}
                        max={10}
                        className="w-16 h-8 text-center mx-auto"
                        placeholder="0"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Input
                        type="number"
                        value={score.midTerm || ''}
                        onChange={(e) => handleScoreChange(index, 'midTerm', Math.min(20, Math.max(0, Number(e.target.value))))}
                        min={0}
                        max={20}
                        className="w-16 h-8 text-center mx-auto"
                        placeholder="0"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Input
                        type="number"
                        value={score.examScore || ''}
                        onChange={(e) => handleScoreChange(index, 'examScore', Math.min(50, Math.max(0, Number(e.target.value))))}
                        min={0}
                        max={50}
                        className="w-16 h-8 text-center mx-auto"
                        placeholder="0"
                      />
                    </TableCell>
                    <TableCell className="text-center font-bold">{score.totalScore}</TableCell>
                    <TableCell className="text-center">
                      {score.totalScore > 0 && (
                        <Badge className={gradeColor}>{grade}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      {score.isSaved && score.totalScore > 0 ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600 mx-auto" />
                      ) : (
                        <span className="text-xs text-muted-foreground">Unsaved</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Footer */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSaveAll} 
          disabled={isSaving || !hasChanges}
          size="lg"
          className="gap-2"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {isSaving ? 'Saving...' : 'Save All Scores'}
        </Button>
      </div>
    </div>
  );
};
