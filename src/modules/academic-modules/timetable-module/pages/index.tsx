import { useState, useCallback } from "react";
import { TimetableHeader } from "../components/TimetableHeader";
import { TimetableGrid } from "../components/TimetableGrid";
import { UpdatePanel } from "../components/UpdatePanel";
import { TimetableControls } from "../components/TimetableControls";
import { UserRole, SchoolLevel, LEVEL_CLASSES, canRevertChanges } from "../types/timetable";
import { useTimetable } from "../hooks/useTimetable";
import { useSchoolId } from "@/hooks/useSchoolId";
import { exportTimetablePDF } from "../lib/exportTimetablePDF";

const Index = () => {
  const schoolId = useSchoolId();
  const [currentRole, setCurrentRole] = useState<UserRole>("admin");
  const [currentLevel, setCurrentLevel] = useState<SchoolLevel>("primary");
  const [selectedClass, setSelectedClass] = useState(LEVEL_CLASSES["primary"][0]);
  const [selectedArm, setSelectedArm] = useState("A");
  const [selectedTerm, setSelectedTerm] = useState("First Term");
  const [academicYear, setAcademicYear] = useState("2025/2026");
  const [showUpdatePanel, setShowUpdatePanel] = useState(false);

  const handleLevelChange = (level: SchoolLevel) => {
    setCurrentLevel(level);
    setSelectedClass(LEVEL_CLASSES[level][0]);
  };

  const {
    entries,
    changeLogs,
    loading,
    upsertEntry,
    checkConflict,
    revertChange,
    batchInsertEntries,
    copyToArm,
  } = useTimetable({
    level: currentLevel,
    className: selectedClass,
    arm: selectedArm,
    term: selectedTerm,
    academicYear,
  });

  const handleExport = useCallback(() => {
    exportTimetablePDF(entries, {
      level: currentLevel,
      className: selectedClass,
      arm: selectedArm,
      term: selectedTerm,
      academicYear,
    });
  }, [entries, currentLevel, selectedClass, selectedArm, selectedTerm, academicYear]);

  return (
    <div className="min-h-screen bg-background">
      <TimetableHeader
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
      />

      <main className="container mx-auto px-4 py-6 space-y-6">
        <TimetableControls
          currentLevel={currentLevel}
          onLevelChange={handleLevelChange}
          currentRole={currentRole}
          onShowUpdates={() => setShowUpdatePanel(!showUpdatePanel)}
          selectedClass={selectedClass}
          onClassChange={setSelectedClass}
          selectedArm={selectedArm}
          onArmChange={setSelectedArm}
          selectedTerm={selectedTerm}
          onTermChange={setSelectedTerm}
          academicYear={academicYear}
          onAcademicYearChange={setAcademicYear}
          onExport={handleExport}
          schoolId={schoolId}
          onBatchInsert={batchInsertEntries}
          onCopyToArm={copyToArm}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className={showUpdatePanel ? "lg:col-span-2" : "lg:col-span-3"}>
            <TimetableGrid
              level={currentLevel}
              role={currentRole}
              entries={entries}
              loading={loading}
              className={selectedClass}
              arm={selectedArm}
              onCellEdit={upsertEntry}
              onCheckConflict={checkConflict}
            />
          </div>

          {showUpdatePanel && (
            <div className="lg:col-span-1">
              <UpdatePanel
                logs={changeLogs}
                onRevert={revertChange}
                canRevert={canRevertChanges(currentRole)}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
