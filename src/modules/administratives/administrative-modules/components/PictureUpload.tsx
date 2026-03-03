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

  const attachStreamToVideo = useCallback((mediaStream: MediaStream) => {
    const video = videoRef.current;
    if (!video) return;
    video.srcObject = mediaStream;
    video.onloadedmetadata = () => {
      video.play().then(() => {
        setCameraReady(true);
      }).catch((err) => {
        console.error("Video play failed:", err);
      });
    };
  }, []);

  // When dialog opens and video element mounts, attach pending stream
  useEffect(() => {
    if (cameraOpen && pendingStreamRef.current && videoRef.current) {
      attachStreamToVideo(pendingStreamRef.current);
      pendingStreamRef.current = null;
    }
  }, [cameraOpen, attachStreamToVideo]);

  const handleOpenCamera = async () => {
    setCameraReady(false);
    try {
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
    if (!video || !canvas || video.readyState < 2) {
      console.warn("Video not ready for capture, readyState:", video?.readyState);
      return;
    }
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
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
                ref={videoRef}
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
              <Button type="button" onClick={handleCapture}>
                <Camera className="mr-2 h-4 w-4" />
                Capture
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default PictureUpload;
