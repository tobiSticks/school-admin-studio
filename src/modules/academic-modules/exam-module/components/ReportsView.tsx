import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, TrendingUp, Award, Edit, Search } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface StudentGrade {
  id: string;
  name: string;
  studentId: string;
  class: string;
  attendance: number;
  test: number;
  exam: number;
  finalGrade: string;
  finalScore: number;
  manualOverride?: boolean;
}

const ReportsView = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Mathematics");
  const [editingStudent, setEditingStudent] = useState<StudentGrade | null>(null);
  const [manualGrade, setManualGrade] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const subjects = ["Mathematics", "English", "Science", "History", "Geography"];

  const calculateGrade = (score: number): string => {
    if (score >= 90) return "A";
    if (score >= 80) return "B";
    if (score >= 70) return "C";
    if (score >= 60) return "D";
    return "F";
  };

  const [students, setStudents] = useState<StudentGrade[]>([
    { id: "1", name: "Alice Johnson", studentId: "STU001", class: "Grade 10A", attendance: 95, test: 88, exam: 92, finalScore: 90, finalGrade: "A" },
    { id: "2", name: "Bob Smith", studentId: "STU002", class: "Grade 10A", attendance: 88, test: 75, exam: 80, finalScore: 78, finalGrade: "C" },
    { id: "3", name: "Carol Williams", studentId: "STU003", class: "Grade 10B", attendance: 100, test: 95, exam: 97, finalScore: 96, finalGrade: "A" },
    { id: "4", name: "David Brown", studentId: "STU004", class: "Grade 10A", attendance: 75, test: 68, exam: 72, finalScore: 70, finalGrade: "C" },
    { id: "5", name: "Emma Davis", studentId: "STU005", class: "Grade 10B", attendance: 92, test: 85, exam: 88, finalScore: 86, finalGrade: "B" },
    { id: "6", name: "Frank Miller", studentId: "STU006", class: "Grade 10A", attendance: 85, test: 78, exam: 82, finalScore: 80, finalGrade: "B" },
    { id: "7", name: "Grace Wilson", studentId: "STU007", class: "Grade 10B", attendance: 98, test: 92, exam: 94, finalScore: 93, finalGrade: "A" },
  ]);

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.class.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const classAverage = filteredStudents.reduce((sum, s) => sum + s.finalScore, 0) / (filteredStudents.length || 1);
  const highestScore = filteredStudents.length > 0 ? Math.max(...filteredStudents.map(s => s.finalScore)) : 0;
  const lowestScore = filteredStudents.length > 0 ? Math.min(...filteredStudents.map(s => s.finalScore)) : 0;

  const getGradeColor = (grade: string, isOverridden?: boolean) => {
    const baseClass = isOverridden ? "ring-2 ring-warning " : "";
    switch (grade) {
      case "A": return baseClass + "bg-success text-success-foreground";
      case "B": return baseClass + "bg-primary text-primary-foreground";
      case "C": return baseClass + "bg-warning text-warning-foreground";
      default: return baseClass + "bg-destructive text-destructive-foreground";
    }
  };

  const handleManualGradeOverride = () => {
    if (!editingStudent || !manualGrade) return;

    setStudents(prev =>
      prev.map(student =>
        student.id === editingStudent.id
          ? { 
              ...student, 
              finalGrade: manualGrade, 
              manualOverride: true 
            }
          : student
      )
    );

    toast({
      title: "Grade Updated",
      description: `${editingStudent.name}'s grade has been manually set to ${manualGrade}`,
    });

    setIsDialogOpen(false);
    setEditingStudent(null);
    setManualGrade("");
  };

  const openEditDialog = (student: StudentGrade) => {
    setEditingStudent(student);
    setManualGrade(student.finalGrade);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Subject and Search Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select value={selectedSubject} onValueChange={setSelectedSubject}>
          <SelectTrigger>
            <SelectValue placeholder="Select Subject" />
          </SelectTrigger>
          <SelectContent>
            {subjects.map((subject) => (
              <SelectItem key={subject} value={subject}>
                {subject}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              Class Average ({selectedSubject})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{classAverage.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground mt-1">Grade: {calculateGrade(classAverage)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Award className="h-4 w-4 text-success" />
              Highest Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">{highestScore}%</div>
            <p className="text-xs text-muted-foreground mt-1">Grade: {calculateGrade(highestScore)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-warning" />
              Lowest Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning">{lowestScore}%</div>
            <p className="text-xs text-muted-foreground mt-1">Grade: {calculateGrade(lowestScore)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Individual Student Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Individual Student Reports - {selectedSubject}</CardTitle>
          <CardDescription>
            Performance overview for all students. Click edit to manually override grades.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid grid-cols-7 gap-4 font-semibold text-sm text-muted-foreground pb-2 border-b">
              <div className="col-span-2">Student</div>
              <div>ID</div>
              <div>Attendance</div>
              <div>Test</div>
              <div>Exam</div>
              <div>Final Grade</div>
            </div>
            
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <div key={student.id} className="grid grid-cols-7 gap-4 items-center py-2 hover:bg-muted/50 rounded-lg px-2 transition-colors">
                  <div className="col-span-2">
                    <div className="font-medium">{student.name}</div>
                    <div className="text-xs text-muted-foreground">{student.class}</div>
                  </div>
                  <div className="text-sm text-muted-foreground">{student.studentId}</div>
                  <div className="text-sm">{student.attendance}%</div>
                  <div className="text-sm">{student.test}%</div>
                  <div className="text-sm">{student.exam}%</div>
                  <div className="flex items-center gap-2">
                    <Badge className={getGradeColor(student.finalGrade, student.manualOverride)}>
                      {student.finalGrade} ({student.finalScore}%)
                      {student.manualOverride && " *"}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(student)}
                      className="h-7 w-7 p-0"
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No students found matching your search
              </div>
            )}
          </div>
          
          {filteredStudents.some(s => s.manualOverride) && (
            <p className="text-xs text-muted-foreground mt-4 italic">
              * Indicates manually overridden grade
            </p>
          )}
        </CardContent>
      </Card>

      {/* Manual Grade Override Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manual Grade Override</DialogTitle>
            <DialogDescription>
              Override the automatic grade for {editingStudent?.name}
            </DialogDescription>
          </DialogHeader>
          
          {editingStudent && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-muted-foreground">Attendance</div>
                  <div className="font-semibold">{editingStudent.attendance}%</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Test</div>
                  <div className="font-semibold">{editingStudent.test}%</div>
                </div>
                <div>
                  <div className="text-muted-foreground">Exam</div>
                  <div className="font-semibold">{editingStudent.exam}%</div>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Set Manual Grade
                </label>
                <Select value={manualGrade} onValueChange={setManualGrade}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">A</SelectItem>
                    <SelectItem value="B">B</SelectItem>
                    <SelectItem value="C">C</SelectItem>
                    <SelectItem value="D">D</SelectItem>
                    <SelectItem value="F">F</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleManualGradeOverride}>
              Save Override
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ReportsView;
