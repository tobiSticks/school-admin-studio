import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Hash, Search, UserPlus, Save, Trash2 } from "lucide-react";

interface ManualAdmissionEntry {
  id: string;
  studentName: string;
  admissionNumber: string;
  class: string;
  dateAssigned: string;
}

const CLASSES = ["Nursery 1", "Nursery 2", "Nursery 3", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"];

export default function AdmissionNumberManualPage() {
  const [studentName, setStudentName] = useState("");
  const [admissionNumber, setAdmissionNumber] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [entries, setEntries] = useState<ManualAdmissionEntry[]>([
    { id: "1", studentName: "John Doe", admissionNumber: "ADM/2024/001", class: "Grade 1", dateAssigned: "2024-01-15" },
    { id: "2", studentName: "Jane Smith", admissionNumber: "ADM/2024/002", class: "Grade 2", dateAssigned: "2024-01-16" },
    { id: "3", studentName: "Michael Johnson", admissionNumber: "ADM/2024/003", class: "Nursery 3", dateAssigned: "2024-01-17" },
  ]);

  const handleAssign = () => {
    if (!studentName.trim() || !admissionNumber.trim() || !selectedClass) {
      toast.error("Please fill in all fields");
      return;
    }

    // Check for duplicate admission number
    if (entries.some(e => e.admissionNumber === admissionNumber)) {
      toast.error("This admission number is already assigned");
      return;
    }

    const newEntry: ManualAdmissionEntry = {
      id: Date.now().toString(),
      studentName: studentName.trim(),
      admissionNumber: admissionNumber.trim(),
      class: selectedClass,
      dateAssigned: new Date().toISOString().split("T")[0],
    };

    setEntries([newEntry, ...entries]);
    setStudentName("");
    setAdmissionNumber("");
    setSelectedClass("");
    toast.success("Admission number assigned successfully");
  };

  const handleDelete = (id: string) => {
    setEntries(entries.filter(e => e.id !== id));
    toast.success("Entry deleted");
  };

  const filteredEntries = entries.filter(
    e =>
      e.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.admissionNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-xl bg-primary/10">
          <Hash className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Manual Admission Number</h1>
          <p className="text-muted-foreground">Manually assign admission numbers to students</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Assignment Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Assign Admission Number
            </CardTitle>
            <CardDescription>Enter student details and assign a custom admission number</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="studentName">Student Name</Label>
              <Input
                id="studentName"
                placeholder="Enter student's full name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="admissionNumber">Admission Number</Label>
              <Input
                id="admissionNumber"
                placeholder="e.g., ADM/2024/001"
                value={admissionNumber}
                onChange={(e) => setAdmissionNumber(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="class">Class</Label>
              <Select value={selectedClass} onValueChange={setSelectedClass}>
                <SelectTrigger>
                  <SelectValue placeholder="Select class" />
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
            <Button onClick={handleAssign} className="w-full">
              <Save className="h-4 w-4 mr-2" />
              Assign Admission Number
            </Button>
          </CardContent>
        </Card>

        {/* Statistics Card */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
            <CardDescription>Overview of manual admission assignments</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-primary/10 text-center">
                <p className="text-3xl font-bold text-primary">{entries.length}</p>
                <p className="text-sm text-muted-foreground">Total Assigned</p>
              </div>
              <div className="p-4 rounded-lg bg-accent/10 text-center">
                <p className="text-3xl font-bold text-accent-foreground">{new Set(entries.map(e => e.class)).size}</p>
                <p className="text-sm text-muted-foreground">Classes</p>
              </div>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm font-medium">Latest Assignment</p>
              {entries[0] && (
                <p className="text-sm text-muted-foreground mt-1">
                  {entries[0].studentName} - {entries[0].admissionNumber}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assigned Numbers Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle>Assigned Admission Numbers</CardTitle>
              <CardDescription>List of all manually assigned admission numbers</CardDescription>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student Name</TableHead>
                <TableHead>Admission Number</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Date Assigned</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No entries found
                  </TableCell>
                </TableRow>
              ) : (
                filteredEntries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium">{entry.studentName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{entry.admissionNumber}</Badge>
                    </TableCell>
                    <TableCell>{entry.class}</TableCell>
                    <TableCell>{entry.dateAssigned}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(entry.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
