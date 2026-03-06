import { useCurriculum } from "../hooks/useCurriculum";
import { SchemeOfWork } from "../components/SchemeOfWork";

const Curriculum = () => {
  const { topics, loading, createTopic, updateTopic, deleteTopic, toggleCompleted } = useCurriculum();

  return (
    <div className="space-y-4">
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
      />
    </div>
  );
};

export default Curriculum;
