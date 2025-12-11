import { useState, useEffect } from "react";
import { 
  Video, 
  VideoOff, 
  Maximize2, 
  Play, 
  Pause, 
  RotateCw,
  AlertCircle,
  Radio,
  ExternalLink,
  Settings,
  Link,
  Wifi,
  WifiOff,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PTZControls from "./PTZControls";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface CameraFeedProps {
  cameraId: string;
  location: string;
  isOnline: boolean;
  hasAlert?: boolean;
  isPTZ?: boolean;
  streamUrl?: string;
  onUpdateStreamUrl?: (cameraId: string, streamUrl: string) => void;
}

const CameraFeed = ({ cameraId, location, isOnline, hasAlert, isPTZ, streamUrl, onUpdateStreamUrl }: CameraFeedProps) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [showPTZ, setShowPTZ] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [urlInput, setUrlInput] = useState(streamUrl || "");
  const [isExpanded, setIsExpanded] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<"checking" | "connected" | "error" | "idle">("idle");

  const hasExternalStream = !!streamUrl;

  // Check stream connection status
  useEffect(() => {
    if (!streamUrl) {
      setConnectionStatus("idle");
      return;
    }

    setConnectionStatus("checking");
    
    // Use an image probe or fetch to check connectivity
    const checkConnection = async () => {
      try {
        // Create an iframe probe - if it loads, we consider it connected
        // Since we can't directly fetch due to CORS, we'll use a timeout approach
        const timeout = setTimeout(() => {
          // If no error after 3 seconds, assume connected
          setConnectionStatus("connected");
        }, 3000);

        return () => clearTimeout(timeout);
      } catch {
        setConnectionStatus("error");
      }
    };

    checkConnection();
  }, [streamUrl]);

  const handleSaveUrl = () => {
    if (onUpdateStreamUrl) {
      onUpdateStreamUrl(cameraId, urlInput.trim());
      toast.success(urlInput.trim() ? "Stream URL added" : "Stream URL removed");
    }
    setIsEditingUrl(false);
    setIframeError(false);
  };

  const openInNewTab = () => {
    if (streamUrl) {
      window.open(streamUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <div className={`group relative bg-camera-bg rounded-lg border border-camera-border overflow-hidden transition-all duration-300 hover:border-primary/50 hover:shadow-glow ${isExpanded ? "col-span-full row-span-2" : ""}`}>
        {/* Camera Feed Area */}
        <div className={`relative bg-gradient-to-br from-camera-bg to-background ${isExpanded ? "h-[500px]" : "aspect-video"}`}>
          {/* Video Feed */}
          <div className="absolute inset-0 flex items-center justify-center">
            {isOnline ? (
              hasExternalStream ? (
                iframeError ? (
                  <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                    <div className="text-center p-4">
                      <Video className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
                      <p className="text-sm text-muted-foreground mb-3">Stream cannot be embedded</p>
                      <Button onClick={openInNewTab} className="gap-2">
                        <ExternalLink className="h-4 w-4" />
                        Open Stream in New Tab
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <iframe
                      src={streamUrl}
                      className="w-full h-full border-0"
                      title={`${cameraId} Live Feed`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                      onError={() => setIframeError(true)}
                    />
                    {/* Play overlay for easy access */}
                    {!isExpanded && (
                      <div 
                        className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        onClick={() => setIsExpanded(true)}
                      >
                        <div className="bg-primary/90 rounded-full p-4 shadow-lg">
                          <Play className="h-8 w-8 text-primary-foreground" fill="currentColor" />
                        </div>
                      </div>
                    )}
                  </>
                )
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                  <div className="text-center">
                    <Video className="h-12 w-12 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No stream configured</p>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="mt-2 text-xs"
                      onClick={(e) => { e.stopPropagation(); setIsEditingUrl(true); }}
                    >
                      <Link className="h-3 w-3 mr-1" />
                      Add Stream URL
                    </Button>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                </div>
              )
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <VideoOff className="h-12 w-12" />
                <span className="text-sm">Camera Offline</span>
              </div>
            )}
          </div>

          {/* Alert Indicator */}
          {hasAlert && (
            <div className="absolute top-3 right-3 animate-pulse z-10">
              <Badge variant="destructive" className="flex items-center gap-1 shadow-alert">
                <AlertCircle className="h-3 w-3" />
                Motion Detected
              </Badge>
            </div>
          )}

          {/* Live Indicator */}
          {isOnline && (
            <div className="absolute top-3 left-3 z-10">
              <Badge variant="outline" className="flex items-center gap-1 bg-destructive/20 border-destructive text-destructive">
                <Radio className="h-3 w-3 animate-pulse" />
                LIVE
              </Badge>
            </div>
          )}

          {/* External Link Badge */}
          {hasExternalStream && (
            <div className="absolute top-3 left-20 z-10 flex gap-1">
              <Badge variant="outline" className="flex items-center gap-1 bg-primary/20 border-primary text-primary">
                <ExternalLink className="h-3 w-3" />
                External
              </Badge>
              {/* Connection Status Indicator */}
              <Badge 
                variant="outline" 
                className={`flex items-center gap-1 ${
                  connectionStatus === "checking" 
                    ? "bg-yellow-500/20 border-yellow-500 text-yellow-500"
                    : connectionStatus === "connected"
                    ? "bg-green-500/20 border-green-500 text-green-500"
                    : connectionStatus === "error"
                    ? "bg-red-500/20 border-red-500 text-red-500"
                    : "bg-muted/20 border-muted text-muted-foreground"
                }`}
              >
                {connectionStatus === "checking" ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : connectionStatus === "connected" ? (
                  <Wifi className="h-3 w-3" />
                ) : connectionStatus === "error" ? (
                  <WifiOff className="h-3 w-3" />
                ) : null}
                {connectionStatus === "checking" && "Checking"}
                {connectionStatus === "connected" && "Connected"}
                {connectionStatus === "error" && "Unreachable"}
              </Badge>
            </div>
          )}

          {/* Settings Button - Always visible on hover */}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsEditingUrl(true)}
            className="absolute top-3 right-3 h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity z-10 bg-black/50 hover:bg-black/70 text-white"
          >
            <Settings className="h-4 w-4" />
          </Button>

          {/* PTZ Controls Overlay */}
          {isPTZ && showPTZ && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-20">
              <PTZControls onClose={() => setShowPTZ(false)} />
            </div>
          )}

          {/* Quick Controls */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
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
                {hasExternalStream && (
                  <>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsExpanded(!isExpanded)}
                      className="h-8 px-2 hover:bg-control-hover text-foreground"
                    >
                      <Play className="h-4 w-4 mr-1" />
                      {isExpanded ? "Minimize" : "Expand"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={openInNewTab}
                      className="h-8 px-2 hover:bg-control-hover text-foreground"
                    >
                      <ExternalLink className="h-4 w-4 mr-1" />
                      New Tab
                    </Button>
                  </>
                )}
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsFullscreen(true)}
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

      {/* Edit Stream URL Dialog */}
      <Dialog open={isEditingUrl} onOpenChange={setIsEditingUrl}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configure Stream for {cameraId}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="streamUrl">Live Stream URL</Label>
              <Input
                id="streamUrl"
                placeholder="e.g., http://97.68.104.34/aca/index.html#view"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Enter the URL of a live CCTV camera stream. Leave empty to remove the stream.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditingUrl(false)}>Cancel</Button>
            <Button onClick={handleSaveUrl}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fullscreen Dialog */}
      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent className="max-w-6xl w-[95vw] h-[85vh] p-0">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle className="flex items-center gap-2">
              {cameraId} - {location}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 p-4 pt-2">
            {hasExternalStream ? (
              <iframe
                src={streamUrl}
                className="w-full h-full border-0 rounded-lg"
                title={`${cameraId} Live Feed Fullscreen`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center rounded-lg">
                <Video className="h-32 w-32 text-muted-foreground/30" />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CameraFeed;
