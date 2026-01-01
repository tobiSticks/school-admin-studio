import { useState, useEffect } from "react";
import Dashboard from "../components/Dashboard";
import ControlPanel from "../components/ControlPanel";
import CameraFeed from "../components/CameraFeed";
import PlaybackControls from "../components/PlaybackControls";
import AlertsPanel from "../components/AlertsPanel";

interface Camera {
  id: string;
  location: string;
  isOnline: boolean;
  hasAlert?: boolean;
  isPTZ?: boolean;
  streamUrl?: string;
}

interface Alert {
  id: string;
  cameraId: string;
  type: "motion" | "breach" | "offline";
  timestamp: Date;
  message: string;
}

const STORAGE_KEY = "cctv_cameras";

const defaultCameras: Camera[] = [
  { id: "Classroom-1", location: "Building A, Floor 1", isOnline: true, hasAlert: true, isPTZ: true },
  { id: "Classroom-2", location: "Building A, Floor 1", isOnline: true, isPTZ: false },
  { id: "Hallway-1", location: "Building A, Main Corridor", isOnline: true, isPTZ: true },
  { id: "Admin-1", location: "Administration Office", isOnline: true, isPTZ: false },
  { id: "Entrance-1", location: "Main Entrance", isOnline: true, isPTZ: true },
  { id: "Parking-1", location: "Parking Lot A", isOnline: false, isPTZ: false },
  { id: "Library-1", location: "Library Main Hall", isOnline: true, isPTZ: true },
  { id: "Cafeteria-1", location: "Student Cafeteria", isOnline: true, isPTZ: false },
  { id: "Gym-1", location: "Sports Complex", isOnline: true, isPTZ: true },
  { id: "Lab-1", location: "Science Laboratory", isOnline: true, isPTZ: false },
  { id: "Admin-2", location: "Security Office", isOnline: true, isPTZ: true },
  { id: "Exit-1", location: "Emergency Exit West", isOnline: true, isPTZ: false },
];

const Index = () => {
  const [activeRole, setActiveRole] = useState("Admin");
  const [gridLayout, setGridLayout] = useState("2x2");
  const [cameras, setCameras] = useState<Camera[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return defaultCameras;
      }
    }
    return defaultCameras;
  });
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: "1",
      cameraId: "Classroom-1",
      type: "motion",
      timestamp: new Date(),
      message: "Motion detected in restricted area",
    },
  ]);

  // Persist cameras to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cameras));
  }, [cameras]);

  const activeCameras = cameras.filter(c => c.isOnline).length;

  const getGridCols = () => {
    switch (gridLayout) {
      case "2x2":
        return "grid-cols-2";
      case "3x3":
        return "grid-cols-3";
      case "4x4":
        return "grid-cols-4";
      default:
        return "grid-cols-2";
    }
  };

  const getCamerasToDisplay = () => {
    switch (gridLayout) {
      case "2x2":
        return 4;
      case "3x3":
        return 9;
      case "4x4":
        return 16;
      default:
        return 4;
    }
  };

  const handleDismissAlert = (id: string) => {
    setAlerts(alerts.filter(alert => alert.id !== id));
  };

  const handleUpdateStreamUrl = (cameraId: string, streamUrl: string) => {
    setCameras(cameras.map(camera => 
      camera.id === cameraId 
        ? { ...camera, streamUrl: streamUrl || undefined }
        : camera
    ));
  };

  // Simulate time updates
  useEffect(() => {
    const timer = setInterval(() => {
      // Force re-render for time display
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Dashboard */}
      <Dashboard
        activeRole={activeRole}
        totalCameras={cameras.length}
        activeCameras={activeCameras}
        alerts={alerts.length}
      />

      {/* Control Panel */}
      <ControlPanel
        gridLayout={gridLayout}
        onGridLayoutChange={setGridLayout}
        activeRole={activeRole}
        onRoleChange={setActiveRole}
      />

      {/* Camera Grid */}
      <div className="flex-1 p-6 overflow-auto">
        <div className={`grid ${getGridCols()} gap-4 container mx-auto`}>
          {cameras.slice(0, getCamerasToDisplay()).map((camera) => (
            <CameraFeed
              key={camera.id}
              cameraId={camera.id}
              location={camera.location}
              isOnline={camera.isOnline}
              hasAlert={camera.hasAlert}
              isPTZ={camera.isPTZ}
              streamUrl={camera.streamUrl}
              onUpdateStreamUrl={handleUpdateStreamUrl}
            />
          ))}
        </div>
      </div>

      {/* Playback Controls */}
      <PlaybackControls />

      {/* Alerts Panel */}
      <AlertsPanel alerts={alerts} onDismiss={handleDismissAlert} />
    </div>
  );
};

export default Index;
