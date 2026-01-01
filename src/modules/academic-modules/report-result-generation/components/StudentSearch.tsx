import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Search, User } from "lucide-react";

interface Student {
  id: string;
  name: string;
  grade: string;
  studentId: string;
  performance: string;
}

const sampleStudents: Student[] = [
  {
    id: "1",
    name: "Emma Johnson",
    grade: "10A",
    studentId: "STD2024001",
    performance: "92%",
  },
  {
    id: "2",
    name: "Michael Chen",
    grade: "11C",
    studentId: "STD2024002",
    performance: "88%",
  },
  {
    id: "3",
    name: "Sarah Williams",
    grade: "9B",
    studentId: "STD2024003",
    performance: "95%",
  },
  {
    id: "4",
    name: "James Martinez",
    grade: "10A",
    studentId: "STD2024004",
    performance: "85%",
  },
];

interface StudentSearchProps {
  onSelectStudent: (student: Student) => void;
}

export const StudentSearch = ({ onSelectStudent }: StudentSearchProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setFilteredStudents([]);
      return;
    }

    const results = sampleStudents.filter(
      (student) =>
        student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        student.grade.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredStudents(results);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, student ID, or class..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-10"
          />
        </div>
        <Button onClick={handleSearch}>Search</Button>
      </div>

      {filteredStudents.length > 0 && (
        <div className="space-y-2">
          {filteredStudents.map((student) => (
            <Card
              key={student.id}
              className="p-4 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => onSelectStudent(student)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{student.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {student.studentId} • Grade {student.grade}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-accent">
                    {student.performance}
                  </p>
                  <p className="text-xs text-muted-foreground">Avg. Performance</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {searchQuery && filteredStudents.length === 0 && (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">
            No students found matching "{searchQuery}"
          </p>
        </Card>
      )}
    </div>
  );
};
