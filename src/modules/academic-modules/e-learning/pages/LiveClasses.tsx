import { useState, useRef, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
// import Header from "../components/Header";
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  PhoneOff, 
  Users, 
  MessageSquare,
  Send,
  MonitorUp
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ChatMessage {
  id: number;
  user: string;
  message: string;
  timestamp: Date;
}

interface Participant {
  id: string;
  name: string;
  isVideoOn: boolean;
  isAudioOn: boolean;
}

const LiveClasses = () => {
  const { toast } = useToast();
  const [isInCall, setIsInCall] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 1, user: "Teacher", message: "Welcome to the live class!", timestamp: new Date() }
  ]);
  const [newMessage, setNewMessage] = useState("");
  const [callType, setCallType] = useState<"1on1" | "group" | null>(null);
  const [participants] = useState<Participant[]>([
    { id: "1", name: "Student 1", isVideoOn: true, isAudioOn: true },
    { id: "2", name: "Student 2", isVideoOn: true, isAudioOn: false },
    { id: "3", name: "Student 3", isVideoOn: false, isAudioOn: true },
  ]);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCall = async (type: "1on1" | "group") => {
    try {
      if (!window.isSecureContext) {
        toast({
          title: "Insecure context",
          description: "Enable HTTPS or use localhost to access camera/mic",
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Requesting permissions",
        description: "Please allow access to your camera and microphone",
      });

      // Request audio first (more likely to be granted), then try video
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      let videoStream: MediaStream | null = null;
      try {
        videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
      } catch (ve: any) {
        console.warn("Video permission/availability issue:", ve?.name || ve);
      }

      // Combine available tracks
      const combined = new MediaStream();
      audioStream.getTracks().forEach((t) => combined.addTrack(t));
      if (videoStream) {
        const vt = videoStream.getVideoTracks()[0];
        if (vt) combined.addTrack(vt);
      }

      streamRef.current = combined;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = combined;
        try {
          await localVideoRef.current.play();
        } catch (e) {
          console.warn("Autoplay prevented; video will start after interaction.");
        }
      }

      setIsVideoOn(Boolean(videoStream));
      setIsAudioOn(true);
      setCallType(type);
      setIsInCall(true);
      toast({
        title: videoStream ? "Call Started" : "Audio-only Call Started",
        description: videoStream
          ? `${type === "1on1" ? "One-on-one" : "Group"} call has begun`
          : "Camera access unavailable. Started with microphone only.",
      });
    } catch (error: any) {
      console.error("Media access error:", error);

      let errorMessage = "Failed to access camera/microphone";
      let errorDescription = "Check browser permissions and try again.";

      if (error?.name === "NotAllowedError" || error?.name === "PermissionDeniedError") {
        errorMessage = "Permission denied";
        errorDescription = "Allow camera and microphone in site settings, then retry.";
      } else if (error?.name === "NotFoundError" || error?.name === "DevicesNotFoundError") {
        errorMessage = "No devices found";
        errorDescription = "Connect a camera and microphone to use this feature.";
      } else if (error?.name === "NotReadableError" || error?.name === "TrackStartError") {
        errorMessage = "Device already in use";
        errorDescription = "Close other apps using the camera/microphone and retry.";
      }

      toast({
        title: errorMessage,
        description: errorDescription,
        variant: "destructive",
      });
    }
  };

  // Quick test helper to inspect permission state and guide the user
  const testPermissions = async () => {
    try {
      const cam = await (navigator.permissions as any)?.query?.({ name: "camera" as any });
      const mic = await (navigator.permissions as any)?.query?.({ name: "microphone" as any });

      const notes: string[] = [];
      if (!window.isSecureContext) notes.push("Site is not secure (HTTPS required)");
      if (cam?.state) notes.push(`Camera: ${cam.state}`);
      if (mic?.state) notes.push(`Microphone: ${mic.state}`);

      // Attempt a short, silent request (audio only) to surface browser prompt
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: true });
        s.getTracks().forEach((t) => t.stop());
        notes.push("Audio access OK");
      } catch (e: any) {
        notes.push(`Audio access failed: ${e?.name || e}`);
      }

      toast({
        title: "Permissions check",
        description: notes.join(" • "),
      });
    } catch (e) {
      toast({
        title: "Permissions API unavailable",
        description: "Try starting a call to trigger the browser prompt",
      });
    }
  };

  const endCall = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    setIsInCall(false);
    setCallType(null);
    toast({
      title: "Call Ended",
      description: "The live class has ended",
    });
  };

  const toggleVideo = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOn(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioOn(audioTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true
        });
        setIsScreenSharing(true);
        toast({
          title: "Screen Sharing",
          description: "You are now sharing your screen",
        });
        
        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
        };
      } else {
        setIsScreenSharing(false);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to share screen",
        variant: "destructive",
      });
    }
  };

  const sendMessage = () => {
    if (newMessage.trim()) {
      const message: ChatMessage = {
        id: chatMessages.length + 1,
        user: "You",
        message: newMessage,
        timestamp: new Date()
      };
      setChatMessages([...chatMessages, message]);
      setNewMessage("");
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* <Header /> */}
      
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
            Live Classes
          </h1>
          <p className="text-foreground/70">
            Connect with students through real-time video sessions
          </p>
        </div>

        {!isInCall ? (
          <div className="space-y-6 max-w-4xl mx-auto">
            <Card className="p-4 bg-muted/50">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">
                  Tip: allow camera and microphone permissions. If it was denied, click Test to see status and guidance.
                </p>
                <Button variant="outline" size="sm" onClick={testPermissions} className="gap-2">
                  <Mic className="h-4 w-4" />
                  Test Camera & Mic
                </Button>
              </div>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-8 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => startCall("1on1")}>
                <div className="text-center space-y-4">
                  <div className="mx-auto w-16 h-16 rounded-full bg-gradient-primary flex items-center justify-center">
                    <Video className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <h3 className="text-2xl font-semibold">1-on-1 Session</h3>
                  <p className="text-foreground/70">
                    Start a private video call with an individual student
                  </p>
                  <Button variant="hero" className="w-full">
                    Start 1-on-1 Call
                  </Button>
                </div>
              </Card>

              <Card className="p-8 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => startCall("group")}>
                <div className="text-center space-y-4">
                  <div className="mx-auto w-16 h-16 rounded-full bg-gradient-secondary flex items-center justify-center">
                    <Users className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <h3 className="text-2xl font-semibold">Group Class</h3>
                  <p className="text-foreground/70">
                    Host a live class session with multiple students
                  </p>
                  <Button variant="secondary" className="w-full">
                    Start Group Call
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-4">
              {/* Main Video Area */}
              <Card className="relative aspect-video bg-secondary overflow-hidden">
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {!isVideoOn && (
                  <div className="absolute inset-0 flex items-center justify-center bg-secondary">
                    <VideoOff className="h-16 w-16 text-muted-foreground" />
                  </div>
                )}
                <Badge className="absolute top-4 left-4 bg-accent">
                  {callType === "1on1" ? "1-on-1 Session" : "Group Class"}
                </Badge>
                <Badge className="absolute top-4 right-4 bg-success">
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-success-foreground animate-pulse"></span>
                    Live
                  </span>
                </Badge>
              </Card>

              {/* Participant Videos for Group Call */}
              {callType === "group" && (
                <div className="grid grid-cols-3 gap-4">
                  {participants.map((participant) => (
                    <Card key={participant.id} className="relative aspect-video bg-secondary overflow-hidden">
                      <div className="absolute inset-0 flex items-center justify-center">
                        {participant.isVideoOn ? (
                          <div className="text-4xl font-bold text-muted-foreground">
                            {participant.name[0]}
                          </div>
                        ) : (
                          <VideoOff className="h-8 w-8 text-muted-foreground" />
                        )}
                      </div>
                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                        <span className="text-xs text-primary-foreground bg-secondary/80 px-2 py-1 rounded">
                          {participant.name}
                        </span>
                        {!participant.isAudioOn && (
                          <MicOff className="h-4 w-4 text-destructive" />
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Controls */}
              <Card className="p-4">
                <div className="flex items-center justify-center gap-4">
                  <Button
                    variant={isVideoOn ? "secondary" : "destructive"}
                    size="icon"
                    onClick={toggleVideo}
                  >
                    {isVideoOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                  </Button>
                  
                  <Button
                    variant={isAudioOn ? "secondary" : "destructive"}
                    size="icon"
                    onClick={toggleAudio}
                  >
                    {isAudioOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                  </Button>

                  <Button
                    variant={isScreenSharing ? "hero" : "secondary"}
                    size="icon"
                    onClick={toggleScreenShare}
                  >
                    <MonitorUp className="h-5 w-5" />
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsChatOpen(!isChatOpen)}
                  >
                    <MessageSquare className="h-5 w-5" />
                  </Button>

                  <Button
                    variant="destructive"
                    onClick={endCall}
                    className="gap-2"
                  >
                    <PhoneOff className="h-5 w-5" />
                    End Call
                  </Button>
                </div>
              </Card>
            </div>

            {/* Chat Panel */}
            {isChatOpen && (
              <Card className="lg:col-span-1 flex flex-col h-[600px]">
                <div className="p-4 border-b">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Chat & Q&A
                  </h3>
                </div>
                
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {chatMessages.map((msg) => (
                      <div key={msg.id} className="space-y-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-semibold text-sm">{msg.user}</span>
                          <span className="text-xs text-muted-foreground">
                            {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/80">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <div className="p-4 border-t">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type your message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                    />
                    <Button size="icon" onClick={sendMessage}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default LiveClasses;
