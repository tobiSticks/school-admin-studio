import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useCurriculum } from "../hooks/useCurriculum";
import { useLessonPlans } from "../hooks/useLessonPlans";
import { SchemeOfWork } from "../components/SchemeOfWork";

const Curriculum = () => {
  const { topics, loading, createTopic, updateTopic, deleteTopic, toggleCompleted } = useCurriculum();
  const { plans } = useLessonPlans();
  const [searchParams] = useSearchParams();
  const autoOpenAdd = searchParams.get("action") === "add";

  return (
    <div className="space-y-4">
      {/* Back + Breadcrumb */}
      <div className="flex items-center gap-2 mb-4">
        <Link to="/academic/lesson-planning">
          <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Lesson Planning
          </Button>
        </Link>
        <span className="text-muted-foreground">/</span>
        <span className="text-sm font-medium text-foreground">Scheme of Work</span>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-foreground">Scheme of Work</h2>
        <p className="text-sm text-muted-foreground mt-1">Term-based curriculum planning (Weeks 1–13)</p>
      </div>

      <SchemeOfWork
        topics={topics}
        loading={loading}
        onCreateTopic={createTopic}
        onUpdateTopic={updateTopic}
        onDeleteTopic={deleteTopic}
        onToggleCompleted={toggleCompleted}
        plans={plans}
        initialOpenAdd={autoOpenAdd}
      />
    </div>
  );
};

export default Curriculum;
