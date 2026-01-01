import { useState } from "react";
import { TimetableHeader } from "../components/TimetableHeader";
import { TimetableGrid } from "../components/TimetableGrid";
import { UpdatePanel } from "../components/UpdatePanel";
import { TimetableControls } from "../components/TimetableControls";
import { UserRole, SchoolLevel } from "../types/timetable";


const Index = () => {
  const [currentRole, setCurrentRole] = useState<UserRole>("admin");
  const [currentLevel, setCurrentLevel] = useState<SchoolLevel>("primary");
  const [showUpdatePanel, setShowUpdatePanel] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <TimetableHeader 
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
      />
      
      <main className="container mx-auto px-4 py-6 space-y-6">
        <TimetableControls
          currentLevel={currentLevel}
          onLevelChange={setCurrentLevel}
          currentRole={currentRole}
          onShowUpdates={() => setShowUpdatePanel(!showUpdatePanel)}
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TimetableGrid 
              level={currentLevel}
              role={currentRole}
            />
          </div>
          
          {showUpdatePanel && (
            <div className="lg:col-span-1">
              <UpdatePanel />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
