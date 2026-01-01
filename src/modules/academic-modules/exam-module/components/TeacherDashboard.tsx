import { GraduationCap, ClipboardCheck, FileText, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TeacherDashboardProps {
  onNavigate: (view: "attendance" | "tests" | "exams" | "reports") => void;
  activeView: string;
}

const TeacherDashboard = ({ onNavigate, activeView }: TeacherDashboardProps) => {
  const navItems = [
    { id: "attendance", label: "Attendance", icon: ClipboardCheck },
    { id: "tests", label: "Test Scores", icon: FileText },
    { id: "exams", label: "Exam Scores", icon: GraduationCap },
    { id: "reports", label: "Reports", icon: BarChart3 },
  ];

  return (
<div className="w-full bg-gradient-to-r from-primary to-accent text-white shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <GraduationCap className="h-8 w-8" />
            <div>
              <h1 className="text-2xl font-bold">Teacher Dashboard</h1>
              <p className="text-sm text-primary-foreground/80">Exams & Grading Module</p>
            </div>
          </div>
        </div>
        
        <div className="flex gap-3 flex-wrap">
          {navItems.map((item) => (
            <Button
  key={item.id}
  onClick={() => onNavigate(item.id as any)}
  variant={activeView === item.id ? "default" : "outline"}
  className={`flex items-center gap-2 font-medium ${
    activeView === item.id
      ? "bg-white text-primary hover:bg-white/90"
      : "bg-white/80 text-primary hover:text-primary hover:bg-white"
  }`}
>
  <item.icon className="h-4 w-4" />
  {item.label}
</Button>

          ))}
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
