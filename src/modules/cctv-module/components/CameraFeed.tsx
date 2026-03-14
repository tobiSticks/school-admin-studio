import { useState } from "react";
import {
  Video, VideoOff, Maximize2, Play, ExternalLink, Radio, Settings, Link,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PTZControls from "./PTZControls";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { CCTVCamera } from "../hooks/useCCTVDB";

interface CameraFeedProps {
  camera: CCTVCamera;
  onUpdateStreamUrl?: (id: string, url: string) => void;
}

const CameraFeed = ({ camera, onUpdateStreamUrl }: CameraFeedProps) => {
  const [showPTZ, setShowPTZ] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isEditingUrl, setIsEditingUrl] = useState(false);
  const [urlInput, setUrlInput] = useState(camera.stream_url || "");
  const [iframeError, setIframeError] = useState(false);

  const hasStream = !!camera.stream_url;

  const handleSaveUrl = () => {
    onUpdateStreamUrl?.(camera.id, urlInput.trim());
    setIsEditingUrl(false);
    setIframeError(false);
  };

  const renderStream = () => {
    if (!camera.is_online) {
      return (
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <VideoOff className="h-12 w-12" />
          <span className="text-sm">Camera Offline</span>
        </div>
      );
    }

    if (!hasStream) {
      return (
        <div className="text-center">
          <Video className="h-12 w-12 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-xs text-muted-foreground">No stream configured</p>
          {onUpdateStreamUrl && (
            <Button size="sm" variant="outline" className="mt-2 text-xs" onClick={() => setIsEditingUrl(true)}>
              <Link className="h-3 w-3 mr-1" /> Add Stream URL
            </Button>
          )}
        </div>
      );
    }

    if (iframeError) {
      return (
        <div className="text-center p-4">
          <Video className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground mb-3">Stream cannot be embedded</p>
          <Button onClick={() => window.open(camera.stream_url!, '_blank')} className="gap-2">
            <ExternalLink className="h-4 w-4" /> Open in New Tab
          </Button>
        </div>
      );
    }

    if (camera.stream_type === "image") {
      return <img src={camera.stream_url!} alt={camera.camera_name} className="w-full h-full object-cover" />;
    }

    return (
      <iframe
        src={camera.stream_url!}
        className="w-full h-full border-0"
        title={`${camera.camera_name} Live Feed`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        onError={() => setIframeError(true)}
      />
    );
  };

  return (
    <>
      <div className="group relative bg-card rounded-lg border border-border overflow-hidden transition-all duration-300 hover:border-primary/50 hover:shadow-lg">
        <div className="relative bg-gradient-to-br from-muted/30 to-background aspect-video">
          <div className="absolute inset-0 flex items-center justify-center">
            {renderStream()}
          </div>

          {camera.is_online && (
            <div className="absolute top-3 left-3 z-10">
              <Badge variant="outline" className="flex items-center gap-1 bg-destructive/20 border-destructive text-destructive text-xs">
                <Radio className="h-3 w-3 animate-pulse" /> LIVE
              </Badge>
            </div>
          )}

          {onUpdateStreamUrl && (
            <Button
              size="sm" variant="ghost"
              onClick={() => setIsEditingUrl(true)}
              className="absolute top-3 right-3 h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity z-10 bg-black/50 hover:bg-black/70 text-white"
            >
              <Settings className="h-3.5 w-3.5" />
            </Button>
          )}

          {camera.is_ptz && showPTZ && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-20">
              <PTZControls onClose={() => setShowPTZ(false)} />
            </div>
          )}

          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                {camera.is_ptz && (
                  <Button size="sm" variant="ghost" onClick={() => setShowPTZ(!showPTZ)} className="h-7 px-2 text-white hover:bg-white/20 text-xs">
                    PTZ
                  </Button>
                )}
                {hasStream && (
                  <Button size="sm" variant="ghost" onClick={() => window.open(camera.stream_url!, '_blank')} className="h-7 px-2 text-white hover:bg-white/20 text-xs">
                    <ExternalLink className="h-3 w-3 mr-1" /> New Tab
                  </Button>
                )}
              </div>
              <Button size="sm" variant="ghost" onClick={() => setIsFullscreen(true)} className="h-7 w-7 p-0 text-white hover:bg-white/20">
                <Maximize2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

        <div className="p-3 bg-card border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-sm text-foreground">{camera.camera_name}</h3>
              <p className="text-xs text-muted-foreground">{camera.location}</p>
            </div>
            <Badge variant={camera.is_online ? "default" : "secondary"} className={camera.is_online ? "bg-green-600 text-xs" : "text-xs"}>
              {camera.is_online ? "Online" : "Offline"}
            </Badge>
          </div>
        </div>
      </div>

      <Dialog open={isEditingUrl} onOpenChange={setIsEditingUrl}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configure Stream — {camera.camera_name}</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <Label>Live Stream URL</Label>
              <Input placeholder="https://..." value={urlInput} onChange={(e) => setUrlInput(e.target.value)} />
              <p className="text-xs text-muted-foreground">Enter a live CCTV stream URL. Leave empty to remove.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditingUrl(false)}>Cancel</Button>
            <Button onClick={handleSaveUrl}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent className="max-w-6xl w-[95vw] h-[85vh] p-0">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle>{camera.camera_name} — {camera.location}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 p-4 pt-2">
            {hasStream ? (
              camera.stream_type === "image" ? (
                <img src={camera.stream_url!} alt={camera.camera_name} className="w-full h-full object-contain rounded-lg" />
              ) : (
                <iframe src={camera.stream_url!} className="w-full h-full border-0 rounded-lg" title="Fullscreen Feed" allow="accelerometer; autoplay; fullscreen" />
              )
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center rounded-lg">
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
