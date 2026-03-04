import { useState, useRef, useCallback, useEffect } from "react";
import { Camera, Upload, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PictureUploadProps {
  onImageChange?: (image: string | null) => void;
}

const PictureUpload = ({ onImageChange }: PictureUploadProps) => {
  const [image, setImage] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pendingStreamRef = useRef<MediaStream | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImage(result);
        onImageChange?.(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  const attachStreamToVideo = useCallback((node: HTMLVideoElement, mediaStream: MediaStream) => {
    node.srcObject = mediaStream;

    const tryPlay = () => {
      node.play().then(() => {
        setCameraReady(true);
      }).catch((err) => {
        console.error("Video play failed:", err);
      });
    };

    // If metadata is already loaded, play immediately; otherwise wait for it
    if (node.readyState >= 1) {
      tryPlay();
    } else {
      node.onloadedmetadata = () => tryPlay();
    }
  }, []);

  // Callback ref: attach stream as soon as the video element mounts
  const videoCallbackRef = useCallback((node: HTMLVideoElement | null) => {
    (videoRef as React.MutableRefObject<HTMLVideoElement | null>).current = node;
    if (node && pendingStreamRef.current) {
      attachStreamToVideo(node, pendingStreamRef.current);
      pendingStreamRef.current = null;
    }
  }, [attachStreamToVideo]);

  const handleOpenCamera = async () => {
    setCameraReady(false);
    try {
      // CRITICAL: getUserMedia called directly in click handler for browser gesture policy
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      setStream(mediaStream);
      pendingStreamRef.current = mediaStream;
      setCameraOpen(true);
    } catch (error) {
      console.error("Camera access error:", error);
      if (fileInputRef.current) {
        fileInputRef.current.setAttribute("capture", "user");
        fileInputRef.current.click();
        fileInputRef.current.removeAttribute("capture");
      }
    }
  };

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) {
      console.warn("Video or canvas element not available");
      return;
    }

    // Wait for at least one painted frame before capturing
    const doCapture = () => {
      const w = video.videoWidth;
      const h = video.videoHeight;
      if (!w || !h) {
        console.warn("Video dimensions not available:", w, h);
        return;
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        setImage(dataUrl);
        onImageChange?.(dataUrl);
      }
      stopCamera();
      setCameraOpen(false);
      setCameraReady(false);
    };

    // Use requestAnimationFrame to ensure the latest frame is painted
    if (video.readyState >= 2) {
      requestAnimationFrame(doCapture);
    } else {
      // If video isn't ready yet, wait for it
      video.oncanplay = () => {
        requestAnimationFrame(doCapture);
      };
    }
  };

  const handleCloseCamera = () => {
    stopCamera();
    setCameraOpen(false);
  };

  return (
    <>
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 text-card-foreground">Student Picture</h3>
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <div className="flex-shrink-0">
            <div className="w-48 h-48 border-2 border-dashed border-border rounded-lg flex items-center justify-center bg-muted/30 overflow-hidden">
              {image ? (
                <img src={image} alt="Student" className="w-full h-full object-cover" />
              ) : (
                <User className="h-20 w-20 text-muted-foreground" />
              )}
            </div>
          </div>
          <div className="flex flex-col gap-3 flex-1">
            <p className="text-sm text-muted-foreground mb-2">
              {image ? 'Picture uploaded. You can change or recapture it.' : 'Upload or take a passport-sized photograph of the student'}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
            <Button
              type="button"
              variant="outline"
              className="w-full md:w-auto"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="mr-2 h-4 w-4" />
              {image ? 'Re-upload Picture' : 'Upload Picture'}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full md:w-auto"
              onClick={handleOpenCamera}
            >
              <Camera className="mr-2 h-4 w-4" />
              {image ? 'Recapture Picture' : 'Take Picture'}
            </Button>
            {image && (
              <Button
                type="button"
                variant="ghost"
                className="w-full md:w-auto text-destructive hover:text-destructive"
                onClick={() => { setImage(null); onImageChange?.(null); }}
              >
                <X className="mr-2 h-4 w-4" />
                Remove Picture
              </Button>
            )}
          </div>
        </div>
      </Card>

      <Dialog open={cameraOpen} onOpenChange={(open) => !open && handleCloseCamera()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Take Picture</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4">
            <div className="w-full aspect-[4/3] bg-black rounded-lg overflow-hidden">
              <video
                ref={videoCallbackRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
            <canvas ref={canvasRef} className="hidden" />
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={handleCloseCamera}>
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
              <Button type="button" onClick={handleCapture} disabled={!cameraReady}>
                <Camera className="mr-2 h-4 w-4" />
                {cameraReady ? 'Capture' : 'Starting camera...'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PictureUpload;
