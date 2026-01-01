import { useState } from "react";
import TeacherDashboard from "../components/TeacherDashboard";
import ScoreEntry from "../components/ScoreEntry";
import ReportsView from "../components/ReportsView";

const Index = () => {
  const [activeView, setActiveView] = useState<"attendance" | "tests" | "exams" | "reports">("attendance");

  return (
    <div className="min-h-screen bg-background">
      <TeacherDashboard onNavigate={setActiveView} activeView={activeView} />
      
      <div className="container mx-auto px-4 py-8">
        {activeView === "attendance" && <ScoreEntry type="attendance" />}
        {activeView === "tests" && <ScoreEntry type="tests" />}
        {activeView === "exams" && <ScoreEntry type="exams" />}
        {activeView === "reports" && <ReportsView />}
      </div>
    </div>
  );
};

export default Index;
