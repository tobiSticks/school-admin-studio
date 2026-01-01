import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { AttendanceTable } from "../components/AttendanceTable";
import { ClassAttendanceView } from "../components/ClassAttendanceView";
import { AttendancePreview } from "../components/AttendancePreview";
import { AttendanceRecord, Student, CLASSES, AttendanceStatus } from "../type/attendance";
import { toast } from "sonner";
import { format } from "date-fns";
import { Calendar, Users, Eye, Archive } from "lucide-react";

// Mock data for demonstration
const mockStudents: Record<string, Student[]> = {
  "Nursery 2": [
    { id: "12345", name: "John Doe", class: "Nursery 2" },
    { id: "12346", name: "Jane Smith", class: "Nursery 2" },
    { id: "12347", name: "Bob Johnson", class: "Nursery 2" },
    { id: "12348", name: "Alice Williams", class: "Nursery 2" },
  ],
  "Grade 1": [
    { id: "12349", name: "Charlie Brown", class: "Grade 1" },
    { id: "12350", name: "Diana Prince", class: "Grade 1" },
  ],
};

const Index = () => {
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [showClassView, setShowClassView] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewRecords, setPreviewRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([
    {
      id: "1",
      date: "2025-10-14",
      studentId: "12345",
      studentName: "John Doe",
      class: "Nursery 2",
      status: "Present",
      updatedBy: "Mrs. Johnson",
      timestamp: "2025-10-14T08:30:00Z",
    },
    {
      id: "2",
      date: "2025-10-14",
      studentId: "12346",
      studentName: "Jane Smith",
      class: "Nursery 2",
      status: "Absent",
      reason: "Sick",
      updatedBy: "Mrs. Johnson",
      timestamp: "2025-10-14T08:35:00Z",
    },
  ]);

  const handleMarkAttendance = () => {
    if (!selectedClass) {
      toast.error("Please select a class");
      return;
    }
    setShowClassView(true);
  };

  const handleSubmitAttendance = (
    attendance: Array<{ studentId: string; status: AttendanceStatus; reason?: string; timeIn?: string }>
  ) => {
    const students = mockStudents[selectedClass] || [];
    const newRecords: AttendanceRecord[] = attendance.map((a) => {
      const student = students.find((s) => s.id === a.studentId)!;
      return {
        id: Math.random().toString(36).substr(2, 9),
        date: selectedDate,
        studentId: a.studentId,
        studentName: student.name,
        class: selectedClass,
        status: a.status,
        reason: a.reason,
        timeIn: a.timeIn,
        updatedBy: "Current Staff", // In real app, get from auth
        timestamp: new Date().toISOString(),
      };
    });

    setPreviewRecords(newRecords);
    setShowClassView(false);
    setShowPreview(true);
  };

  const handleConfirmSubmit = () => {
    setAttendanceRecords([...previewRecords, ...attendanceRecords]);
    setShowPreview(false);
    setPreviewRecords([]);
    toast.success(`Attendance saved for ${previewRecords.length} student(s)`);
  };

  const handleEdit = (record: AttendanceRecord) => {
    toast.info("Edit functionality would open a form to modify this record");
  };

  const handleDelete = (id: string) => {
    setAttendanceRecords(attendanceRecords.filter((r) => r.id !== id));
    toast.success("Record deleted");
  };

  const handleReverse = (id: string) => {
    toast.info("Reversal functionality would restore the previous state of this record");
  };

  const handleArchive = () => {
    const archiveData = JSON.stringify(attendanceRecords, null, 2);
    const blob = new Blob([archiveData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance-archive-${format(new Date(), "yyyy-MM-dd")}.json`;
    a.click();
    toast.success("Attendance records archived");
  };

  if (showClassView) {
    const students = mockStudents[selectedClass] || [];
    return (
      <ClassAttendanceView
        className={selectedClass}
        students={students}
        date={selectedDate}
        onSubmit={handleSubmitAttendance}
        onCancel={() => setShowClassView(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Attendance Tracking System</h1>
            <p className="text-muted-foreground mt-2">
              Track daily student attendance with ease and efficiency
            </p>
          </div>
          <Button variant="outline" onClick={handleArchive}>
            <Archive className="mr-2 h-4 w-4" />
            Archive Records
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Mark Attendance
              </CardTitle>
              <CardDescription>Select a class and date to mark attendance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="class">Class</Label>
                <Select value={selectedClass} onValueChange={setSelectedClass}>
                  <SelectTrigger id="class">
                    <SelectValue placeholder="Select a class" />
                  </SelectTrigger>
                  <SelectContent>
                    {CLASSES.map((cls) => (
                      <SelectItem key={cls} value={cls}>
                        {cls}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleMarkAttendance} className="w-full" size="lg">
                <Users className="mr-2 h-4 w-4" />
                Start Marking Attendance
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
              <CardDescription>Today's attendance overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-success/10 rounded-lg">
                  <span className="font-medium">Present</span>
                  <span className="text-2xl font-bold text-success">
                    {attendanceRecords.filter((r) => r.status === "Present").length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-destructive/10 rounded-lg">
                  <span className="font-medium">Absent</span>
                  <span className="text-2xl font-bold text-destructive">
                    {attendanceRecords.filter((r) => r.status === "Absent").length}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-warning/10 rounded-lg">
                  <span className="font-medium">Late</span>
                  <span className="text-2xl font-bold text-warning">
                    {attendanceRecords.filter((r) => r.status === "Late").length}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              Attendance Records
            </CardTitle>
            <CardDescription>View and manage all attendance records</CardDescription>
          </CardHeader>
          <CardContent>
            <AttendanceTable
              records={attendanceRecords}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onReverse={handleReverse}
            />
          </CardContent>
        </Card>

        <AttendancePreview
          open={showPreview}
          onClose={() => setShowPreview(false)}
          onConfirm={handleConfirmSubmit}
          records={previewRecords}
        />
      </div>
    </div>
  );
};

export default Index;
