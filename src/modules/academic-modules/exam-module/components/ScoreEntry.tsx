import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";
import { CheckCircle2, AlertCircle, Search, Users, User } from "lucide-react";

interface Student {
  id: string;
  name: string;
  studentId: string;
  class: string;
  scores: {
    [subject: string]: {
      attendance?: number;
      test?: number;
      exam?: number;
    };
  };
}

interface ScoreEntryProps {
  type: "attendance" | "tests" | "exams";
}

const ScoreEntry = ({ type }: ScoreEntryProps) => {
  const [students, setStudents] = useState<Student[]>([
    { id: "1", name: "Alice Johnson", studentId: "STU001", class: "Grade 10A", scores: {} },
    { id: "2", name: "Bob Smith", studentId: "STU002", class: "Grade 10A", scores: {} },
    { id: "3", name: "Carol Williams", studentId: "STU003", class: "Grade 10B", scores: {} },
    { id: "4", name: "David Brown", studentId: "STU004", class: "Grade 10A", scores: {} },
    { id: "5", name: "Emma Davis", studentId: "STU005", class: "Grade 10B", scores: {} },
    { id: "6", name: "Frank Miller", studentId: "STU006", class: "Grade 10A", scores: {} },
    { id: "7", name: "Grace Wilson", studentId: "STU007", class: "Grade 10B", scores: {} },
    { id: "8", name: "Henry Taylor", studentId: "STU008", class: "Grade 10A", scores: {} },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Mathematics");
  const [entryMode, setEntryMode] = useState<"individual" | "class">("class");
  const [selectedStudent, setSelectedStudent] = useState<string>("");

  const subjects = ["Mathematics", "English", "Science", "History", "Geography"];

  const filteredStudents = useMemo(() => {
    if (!searchQuery) return students;
    
    const query = searchQuery.toLowerCase();
    return students.filter(
      student =>
        student.name.toLowerCase().includes(query) ||
        student.studentId.toLowerCase().includes(query) ||
        student.class.toLowerCase().includes(query)
    );
  }, [students, searchQuery]);

  const getScoreConfig = () => {
    switch (type) {
      case "attendance":
        return { min: 0, max: 1, label: "Attendance (0 or 1)", field: "attendance" as const };
      case "tests":
        return { min: 0, max: 100, label: "Test Score (0-100)", field: "test" as const };
      case "exams":
        return { min: 0, max: 100, label: "Exam Score (0-100)", field: "exam" as const };
    }
  };

  const config = getScoreConfig();

  const handleScoreChange = (studentId: string, value: string) => {
    const numValue = parseFloat(value);
    
    if (value && (isNaN(numValue) || numValue < config.min || numValue > config.max)) {
      toast({
        variant: "destructive",
        title: "Invalid Score",
        description: `Score must be between ${config.min} and ${config.max}`,
      });
      return;
    }

    setStudents(prev =>
      prev.map(student => {
        if (student.id === studentId) {
          const subjectScores = student.scores[selectedSubject] || {};
          return {
            ...student,
            scores: {
              ...student.scores,
              [selectedSubject]: {
                ...subjectScores,
                [config.field]: numValue,
              },
            },
          };
        }
        return student;
      })
    );
  };

  const handleSave = () => {
    const studentsToCheck = entryMode === "individual" && selectedStudent
      ? filteredStudents.filter(s => s.id === selectedStudent)
      : filteredStudents;

    const hasEmptyScores = studentsToCheck.some(s => {
      const subjectScores = s.scores[selectedSubject];
      return !subjectScores || subjectScores[config.field] === undefined;
    });
    
    if (hasEmptyScores) {
      toast({
        variant: "destructive",
        title: "Missing Data",
        description: "Please fill in all scores before saving.",
      });
      return;
    }

    toast({
      title: "Scores Saved",
      description: `${selectedSubject} ${type} scores have been saved successfully.`,
    });
  };

  const displayStudents = entryMode === "individual" && selectedStudent
    ? filteredStudents.filter(s => s.id === selectedStudent)
    : filteredStudents;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {type === "attendance" && <CheckCircle2 className="h-5 w-5 text-success" />}
          {type === "tests" && <AlertCircle className="h-5 w-5 text-warning" />}
          {type === "exams" && <CheckCircle2 className="h-5 w-5 text-primary" />}
          {config.label}
        </CardTitle>
        <CardDescription>
          Select a subject and enter scores. Use search to filter students.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* Search and Subject Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, ID, or class..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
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
          </div>

          {/* Entry Mode Tabs */}
          <Tabs value={entryMode} onValueChange={(v) => setEntryMode(v as any)}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="class" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Class Entry
              </TabsTrigger>
              <TabsTrigger value="individual" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Individual Entry
              </TabsTrigger>
            </TabsList>

            <TabsContent value="class" className="space-y-4 mt-4">
              <div className="text-sm text-muted-foreground">
                Enter scores for all students in the class
              </div>
            </TabsContent>

            <TabsContent value="individual" className="space-y-4 mt-4">
              <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a student" />
                </SelectTrigger>
                <SelectContent>
                  {filteredStudents.map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name} ({student.studentId})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TabsContent>
          </Tabs>

          {/* Score Entry Table */}
          {displayStudents.length > 0 ? (
            <>
              <div className="grid grid-cols-4 gap-4 font-semibold text-sm text-muted-foreground pb-2 border-b">
                <div>Student Name</div>
                <div>Student ID</div>
                <div>Class</div>
                <div>Score</div>
              </div>
              
              {displayStudents.map((student) => {
                const subjectScores = student.scores[selectedSubject] || {};
                return (
                  <div key={student.id} className="grid grid-cols-4 gap-4 items-center">
                    <div className="font-medium">{student.name}</div>
                    <div className="text-sm text-muted-foreground">{student.studentId}</div>
                    <div className="text-sm text-muted-foreground">{student.class}</div>
                    <Input
                      type="number"
                      min={config.min}
                      max={config.max}
                      step={type === "attendance" ? 1 : 0.1}
                      value={subjectScores[config.field] ?? ""}
                      onChange={(e) => handleScoreChange(student.id, e.target.value)}
                      placeholder={`${config.min}-${config.max}`}
                      className="max-w-[150px]"
                    />
                  </div>
                );
              })}
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {entryMode === "individual" && !selectedStudent
                ? "Please select a student to enter scores"
                : "No students found matching your search"}
            </div>
          )}

          <div className="pt-4 flex justify-end">
            <Button onClick={handleSave} className="bg-gradient-to-r from-primary to-primary-glow">
              Save Scores for {selectedSubject}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ScoreEntry;
