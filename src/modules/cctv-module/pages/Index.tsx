import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Monitor, Settings, AlertTriangle, Film, Loader2 } from "lucide-react";
import Dashboard from "../components/Dashboard";
import ControlPanel from "../components/ControlPanel";
import CameraFeed from "../components/CameraFeed";
import CameraManagement from "../components/CameraManagement";
import AlertsLog from "../components/AlertsLog";
import RecordingsTab from "../components/RecordingsTab";
import { useCCTVDB } from "../hooks/useCCTVDB";

const Index = () => {
  const {
    cameras, alerts, recordings, isLoading, stats,
    addCamera, updateCamera, deleteCamera,
    markAlertRead, dismissAlert,
    addRecording, deleteRecording,
  } = useCCTVDB();

  const [gridLayout, setGridLayout] = useState("2x2");
  const [selectedGroup, setSelectedGroup] = useState("all");

  const filteredCameras = selectedGroup === "all"
    ? cameras
    : cameras.filter((c) => c.group_name === selectedGroup);

  const getGridCols = () => {
    switch (gridLayout) {
      case "2x2": return "grid-cols-1 sm:grid-cols-2";
      case "3x3": return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3";
      case "4x4": return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
      default: return "grid-cols-1 sm:grid-cols-2";
    }
  };

  const getCamerasToDisplay = () => {
    switch (gridLayout) {
      case "2x2": return 4;
      case "3x3": return 9;
      case "4x4": return 16;
      default: return 4;
    }
  };

  const handleUpdateStreamUrl = (id: string, url: string) => {
    updateCamera(id, { stream_url: url || null });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Dashboard
        totalCameras={stats.total}
        onlineCameras={stats.online}
        unreadAlerts={stats.unreadAlerts}
        groupCount={stats.groups.length}
      />

      <div className="flex-1 container mx-auto px-6 py-6">
        <Tabs defaultValue="live" className="space-y-4">
          <TabsList>
            <TabsTrigger value="live" className="gap-2">
              <Monitor className="h-4 w-4" /> Live View
            </TabsTrigger>
            <TabsTrigger value="manage" className="gap-2">
              <Settings className="h-4 w-4" /> Cameras
            </TabsTrigger>
            <TabsTrigger value="alerts" className="gap-2">
              <AlertTriangle className="h-4 w-4" /> Alerts
              {stats.unreadAlerts > 0 && (
                <span className="ml-1 bg-destructive text-destructive-foreground text-xs rounded-full px-1.5 py-0.5 min-w-[1.25rem] text-center">
                  {stats.unreadAlerts}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="recordings" className="gap-2">
              <Film className="h-4 w-4" /> Recordings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="live">
            <ControlPanel
              gridLayout={gridLayout}
              onGridLayoutChange={setGridLayout}
              groups={stats.groups}
              selectedGroup={selectedGroup}
              onGroupChange={setSelectedGroup}
            />
            {filteredCameras.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <Monitor className="h-12 w-12 mx-auto mb-3 opacity-40" />
                <p>No cameras to display. Add cameras from the Cameras tab.</p>
              </div>
            ) : (
              <div className={`grid ${getGridCols()} gap-4 mt-4`}>
                {filteredCameras.slice(0, getCamerasToDisplay()).map((camera) => (
                  <CameraFeed
                    key={camera.id}
                    camera={camera}
                    onUpdateStreamUrl={handleUpdateStreamUrl}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="manage">
            <CameraManagement
              cameras={cameras}
              onAdd={addCamera}
              onUpdate={updateCamera}
              onDelete={deleteCamera}
            />
          </TabsContent>

          <TabsContent value="alerts">
            <AlertsLog
              alerts={alerts}
              cameras={cameras}
              onMarkRead={markAlertRead}
              onDismiss={dismissAlert}
            />
          </TabsContent>

          <TabsContent value="recordings">
            <RecordingsTab
              recordings={recordings}
              cameras={cameras}
              onAdd={addRecording}
              onDelete={deleteRecording}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
