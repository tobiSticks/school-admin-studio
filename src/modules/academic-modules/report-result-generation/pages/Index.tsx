import { useState } from "react";
import { Dashboard } from "../components/Dashboard";
import { StudentSearch } from "../components/StudentSearch";
import { StudentResults } from "../components/StudentResults";
import { Button } from "@/components/ui/button";
import { GraduationCap, FileText, Settings } from "lucide-react";

type View = "dashboard" | "search" | "results";

interface Student {
  id: string;
  name: string;
  grade: string;
  studentId: string;
  performance: string;
}

const Index = () => {
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const handleSelectStudent = (student: Student) => {
    setSelectedStudent(student);
    setCurrentView("results");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                <GraduationCap className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  School Report System
                </h1>
                <p className="text-xs text-muted-foreground">
                  Academic Year 2024-2025
                </p>
              </div>
            </div>
            <nav className="flex gap-2">
              <Button
                variant={currentView === "dashboard" ? "default" : "ghost"}
                onClick={() => setCurrentView("dashboard")}
                size="sm"
              >
                Dashboard
              </Button>
              <Button
                variant={currentView === "search" ? "default" : "ghost"}
                onClick={() => setCurrentView("search")}
                size="sm"
              >
                <FileText className="h-4 w-4 mr-2" />
                Reports
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === "dashboard" && <Dashboard />}
        
        {currentView === "search" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-foreground">
                Student Reports
              </h2>
              <p className="text-muted-foreground mt-1">
                Search and manage student academic records
              </p>
            </div>
            <StudentSearch onSelectStudent={handleSelectStudent} />
          </div>
        )}
        
        {currentView === "results" && selectedStudent && (
          <div className="space-y-6">
            <Button
              variant="outline"
              onClick={() => setCurrentView("search")}
              size="sm"
            >
              ← Back to Search
            </Button>
            <StudentResults student={selectedStudent} />
          </div>
        )}
      </main>
    </div>
  );
};

export default Index;
