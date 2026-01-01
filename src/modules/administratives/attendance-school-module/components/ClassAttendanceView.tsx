import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Student, AttendanceStatus } from "../type/attendance";
import { Check, X, Clock, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ClassAttendanceViewProps {
  className: string;
  students: Student[];
  date: string;
  onSubmit: (attendance: Array<{ studentId: string; status: AttendanceStatus; reason?: string; timeIn?: string }>) => void;
  onCancel: () => void;
}

export function ClassAttendanceView({ className, students, date, onSubmit, onCancel }: ClassAttendanceViewProps) {
  const [attendance, setAttendance] = useState<
    Record<string, { status: AttendanceStatus; reason?: string; timeIn?: string }>
  >({});

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], status },
    }));
  };

  const handleReasonChange = (studentId: string, reason: string) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], reason },
    }));
  };

  const handleTimeInChange = (studentId: string, timeIn: string) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: { ...prev[studentId], timeIn },
    }));
  };

  const handleSubmit = () => {
    const records = Object.entries(attendance)
      .filter(([_, data]) => data.status)
      .map(([studentId, data]) => ({
        studentId,
        ...data,
      }));
    onSubmit(records);
  };

  const presentCount = Object.values(attendance).filter((a) => a.status === "Present").length;
  const absentCount = Object.values(attendance).filter((a) => a.status === "Absent").length;
  const lateCount = Object.values(attendance).filter((a) => a.status === "Late").length;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Class Attendance</h1>
            <p className="text-muted-foreground mt-1">
              {className} • {new Date(date).toLocaleDateString("en-US", { dateStyle: "full" })}
            </p>
          </div>
          <div className="flex gap-4">
            <Badge variant="default" className="h-8 px-4">
              Present: {presentCount}
            </Badge>
            <Badge variant="destructive" className="h-8 px-4">
              Absent: {absentCount}
            </Badge>
            <Badge variant="secondary" className="h-8 px-4">
              Late: {lateCount}
            </Badge>
          </div>
        </div>

        <div className="grid gap-3">
          {students.map((student) => {
            const status = attendance[student.id]?.status;
            const needsReason = status === "Absent" || status === "Excused Absence";
            const needsTimeIn = status === "Late";

            return (
              <Card key={student.id} className={status ? "ring-2 ring-primary/20" : ""}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <p className="font-semibold">{student.name}</p>
                      <p className="text-sm text-muted-foreground">ID: {student.id}</p>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant={status === "Present" ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleStatusChange(student.id, "Present")}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Present
                      </Button>
                      <Button
                        variant={status === "Absent" ? "destructive" : "outline"}
                        size="sm"
                        onClick={() => handleStatusChange(student.id, "Absent")}
                      >
                        <X className="h-4 w-4 mr-1" />
                        Absent
                      </Button>
                      <Button
                        variant={status === "Late" ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => handleStatusChange(student.id, "Late")}
                      >
                        <Clock className="h-4 w-4 mr-1" />
                        Late
                      </Button>
                      <Button
                        variant={status === "Excused Absence" ? "secondary" : "outline"}
                        size="sm"
                        onClick={() => handleStatusChange(student.id, "Excused Absence")}
                      >
                        <FileText className="h-4 w-4 mr-1" />
                        Excused
                      </Button>
                    </div>
                  </div>

                  {needsReason && (
                    <div className="mt-3">
                      <Label htmlFor={`reason-${student.id}`} className="text-sm">
                        Reason for Absence
                      </Label>
                      <Input
                        id={`reason-${student.id}`}
                        placeholder="Enter reason..."
                        value={attendance[student.id]?.reason || ""}
                        onChange={(e) => handleReasonChange(student.id, e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  )}

                  {needsTimeIn && (
                    <div className="mt-3">
                      <Label htmlFor={`timeIn-${student.id}`} className="text-sm">
                        Time In
                      </Label>
                      <Input
                        id={`timeIn-${student.id}`}
                        type="time"
                        value={attendance[student.id]?.timeIn || ""}
                        onChange={(e) => handleTimeInChange(student.id, e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="flex justify-end gap-3 sticky bottom-6">
          <Button variant="outline" onClick={onCancel} size="lg">
            Cancel
          </Button>
          <Button onClick={handleSubmit} size="lg" disabled={Object.keys(attendance).length === 0}>
            Save Attendance
          </Button>
        </div>
      </div>
    </div>
  );
}
