import { useState } from "react";
import { 
  Video, 
  VideoOff, 
  Maximize2, 
  Play, 
  Pause, 
  RotateCw,
  AlertCircle,
  Radio
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import PTZControls from "./PTZControls";

interface CameraFeedProps {
  cameraId: string;
  location: string;
  isOnline: boolean;
  hasAlert?: boolean;
  isPTZ?: boolean;
}

const CameraFeed = ({ cameraId, location, isOnline, hasAlert, isPTZ }: CameraFeedProps) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [showPTZ, setShowPTZ] = useState(false);

  return (
    <div className="group relative bg-camera-bg rounded-lg border border-camera-border overflow-hidden transition-all duration-300 hover:border-primary/50 hover:shadow-glow">
      {/* Camera Feed Area */}
      <div className="relative aspect-video bg-gradient-to-br from-camera-bg to-background">
        {/* Simulated Video Feed */}
        <div className="absolute inset-0 flex items-center justify-center">
          {isOnline ? (
            <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
              <Video className="h-16 w-16 text-muted-foreground/30" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <VideoOff className="h-12 w-12" />
              <span className="text-sm">Camera Offline</span>
            </div>
          )}
        </div>

        {/* Alert Indicator */}
        {hasAlert && (
          <div className="absolute top-3 right-3 animate-pulse">
            <Badge variant="destructive" className="flex items-center gap-1 shadow-alert">
              <AlertCircle className="h-3 w-3" />
              Motion Detected
            </Badge>
          </div>
        )}

        {/* Live Indicator */}
        {isOnline && (
          <div className="absolute top-3 left-3">
            <Badge variant="outline" className="flex items-center gap-1 bg-destructive/20 border-destructive text-destructive">
              <Radio className="h-3 w-3 animate-pulse" />
              LIVE
            </Badge>
          </div>
        )}

        {/* PTZ Controls Overlay */}
        {isPTZ && showPTZ && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
            <PTZControls onClose={() => setShowPTZ(false)} />
          </div>
        )}

        {/* Quick Controls */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsPlaying(!isPlaying)}
                className="h-8 w-8 p-0 hover:bg-control-hover text-foreground"
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0 hover:bg-control-hover text-foreground"
              >
                <RotateCw className="h-4 w-4" />
              </Button>
              {isPTZ && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowPTZ(!showPTZ)}
                  className="h-8 px-2 hover:bg-control-hover text-foreground"
                >
                  PTZ
                </Button>
              )}
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 hover:bg-control-hover text-foreground"
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Camera Info */}
      <div className="p-3 bg-card border-t border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-sm text-foreground">{cameraId}</h3>
            <p className="text-xs text-muted-foreground">{location}</p>
          </div>
          <Badge variant={isOnline ? "default" : "secondary"} className={isOnline ? "bg-success" : ""}>
            {isOnline ? "Online" : "Offline"}
          </Badge>
        </div>
      </div>
    </div>
  );
};

export default CameraFeed;
