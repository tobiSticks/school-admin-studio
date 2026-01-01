import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Download, Printer, Save, History as HistoryIcon } from "lucide-react";
import { AuditHistory } from "../components/AuditHistory";
import { useAuditTrail } from "../hooks/useAuditTrail";
import { useToast } from "@/hooks/use-toast";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface Subject {
  name: string;
  grade: string;
  weightage: string;
}

interface StudentResultsProps {
  student: {
    id: string;
    name: string;
    grade: string;
    studentId: string;
    performance: string;
  };
}

export const StudentResults = ({ student }: StudentResultsProps) => {
  const [subjects, setSubjects] = useState<Subject[]>([
    { name: "Mathematics", grade: "92", weightage: "20" },
    { name: "English", grade: "88", weightage: "20" },
    { name: "Science", grade: "95", weightage: "20" },
    { name: "History", grade: "85", weightage: "15" },
    { name: "Physical Education", grade: "90", weightage: "10" },
  ]);
  const [attendance, setAttendance] = useState("95");
  const [teacherComments, setTeacherComments] = useState(
    "Excellent performance throughout the semester. Shows strong analytical skills and consistent effort."
  );
  const [isHistoryOpen, setIsHistoryOpen] = useState(true);
  
  const { toast } = useToast();
  const { history, saveToHistory, restoreFromHistory } = useAuditTrail(student.id);

  // Load initial data from latest history on mount
  useEffect(() => {
    if (history.length > 0) {
      const latest = history[0];
      setSubjects(latest.data.subjects);
      setAttendance(latest.data.attendance);
      setTeacherComments(latest.data.teacherComments);
    }
  }, []);

  const calculateWeightedAverage = () => {
    const totalWeight = subjects.reduce(
      (sum, subject) => sum + parseFloat(subject.weightage),
      0
    );
    const weightedSum = subjects.reduce(
      (sum, subject) =>
        sum + (parseFloat(subject.grade) * parseFloat(subject.weightage)) / 100,
      0
    );
    return ((weightedSum / totalWeight) * 100).toFixed(1);
  };

  const handleSubjectChange = (
    index: number,
    field: keyof Subject,
    value: string
  ) => {
    const newSubjects = [...subjects];
    newSubjects[index][field] = value;
    setSubjects(newSubjects);
  };

  const handleSave = () => {
    saveToHistory(
      {
        subjects,
        attendance,
        teacherComments,
      },
      "Admin User" // In a real app, this would come from auth context
    );
    toast({
      title: "Results Saved",
      description: "Student results have been saved successfully.",
    });
  };

  const handleRestore = (record: any) => {
    const restoredData = restoreFromHistory(record);
    setSubjects(restoredData.subjects);
    setAttendance(restoredData.attendance);
    setTeacherComments(restoredData.teacherComments);
    toast({
      title: "Version Restored",
      description: `Restored to version from ${new Date(record.timestamp).toLocaleString()}`,
    });
  };

  const handleExportPDF = () => {
    // PDF export functionality will be implemented
    console.log("Exporting to PDF...");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-foreground">{student.name}</h3>
            <p className="text-muted-foreground">
              {student.studentId} • Grade {student.grade}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Overall Average</p>
            <p className="text-3xl font-bold text-primary">
              {calculateWeightedAverage()}%
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-base font-semibold mb-3 block">
              Subject Grades
            </Label>
            <div className="space-y-3">
              {subjects.map((subject, index) => (
                <div key={index} className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-6">
                    <Input
                      value={subject.name}
                      onChange={(e) =>
                        handleSubjectChange(index, "name", e.target.value)
                      }
                      placeholder="Subject name"
                    />
                  </div>
                  <div className="col-span-3">
                    <Input
                      type="number"
                      value={subject.grade}
                      onChange={(e) =>
                        handleSubjectChange(index, "grade", e.target.value)
                      }
                      placeholder="Grade"
                      min="0"
                      max="100"
                    />
                  </div>
                  <div className="col-span-3">
                    <Input
                      type="number"
                      value={subject.weightage}
                      onChange={(e) =>
                        handleSubjectChange(index, "weightage", e.target.value)
                      }
                      placeholder="Weight %"
                      min="0"
                      max="100"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="attendance">Attendance (%)</Label>
            <Input
              id="attendance"
              type="number"
              value={attendance}
              onChange={(e) => setAttendance(e.target.value)}
              min="0"
              max="100"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="comments">Teacher Comments</Label>
            <Textarea
              id="comments"
              value={teacherComments}
              onChange={(e) => setTeacherComments(e.target.value)}
              rows={4}
              className="mt-1"
            />
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-muted/30">
        <h4 className="font-semibold mb-4">Report Actions</h4>
        <div className="flex flex-wrap gap-3">
          <Button variant="default" onClick={handleSave} className="gap-2">
            <Save className="h-4 w-4" />
            Save Results
          </Button>
          <Button variant="outline" onClick={handleExportPDF} className="gap-2">
            <Download className="h-4 w-4" />
            Export PDF
          </Button>
          <Button variant="outline" onClick={handlePrint} className="gap-2">
            <Printer className="h-4 w-4" />
            Print Report
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-4">
          Generated by: Admin User • {new Date().toLocaleString()}
        </p>
      </Card>

      <Card className="p-6">
        <Collapsible open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0 hover:bg-transparent">
              <div className="flex items-center gap-2">
                <HistoryIcon className="h-5 w-5 text-primary" />
                <h4 className="font-semibold">Version History & Audit Trail</h4>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {history.length} {history.length === 1 ? 'version' : 'versions'}
                </span>
                <span className="text-xs text-muted-foreground">
                  {isHistoryOpen ? '▼' : '▶'}
                </span>
              </div>
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-4">
            <AuditHistory
              studentId={student.id}
              history={history}
              onRestore={handleRestore}
            />
          </CollapsibleContent>
        </Collapsible>
      </Card>
    </div>
  );
};
