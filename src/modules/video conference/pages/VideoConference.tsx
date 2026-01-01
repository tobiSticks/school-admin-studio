import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Peer from 'peerjs';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Monitor, Users, Copy, Check, Minimize2, Maximize2, ScanEye } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { useStaff } from '../contexts/StaffContext';

// Developer: Video Conference Component
// Timestamp: 2025-10-22
// Purpose: Main video conferencing room with WebRTC peer-to-peer connections
// Uses PeerJS for simplified WebRTC implementation with cloud signaling

interface PeerConnection {
  peerId: string;
  stream: MediaStream;
  name: string;
}

const VideoConference: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { logUsage } = useStaff();
  
  const staffId = searchParams.get('staffId') || 'guest';
  const staffName = searchParams.get('staffName') || 'Guest User';
  const roomId = searchParams.get('roomId') || 'default-room';

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [peers, setPeers] = useState<PeerConnection[]>([]);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [myPeerId, setMyPeerId] = useState<string>('');
  const [isCopied, setIsCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'full' | 'half' | 'mini'>('full');
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const peerInstance = useRef<Peer | null>(null);
  const connectionsRef = useRef<Map<string, any>>(new Map());
  const myPeerIdRef = useRef<string>('');
  const dataConnectionsRef = useRef<Map<string, any>>(new Map());
  const coordinatorId = `coord_${roomId}`;

  // Initialize local media stream
  useEffect(() => {
    const initMedia = async () => {
      try {
        console.log(`[${new Date().toLocaleString()}] ${staffName} - Initializing media devices`);
        
        // Try with a shorter timeout and more permissive constraints
        const stream = await Promise.race([
          navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: true
          }),
          new Promise<MediaStream>((_, reject) => 
            setTimeout(() => reject(new Error('Camera access timeout')), 10000)
          )
        ]);
        
        setLocalStream(stream);
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        // Log usage: Joined conference
        logUsage(staffId, staffName, `Joined video conference (Room: ${roomId})`);
        
        toast({
          title: "Connected",
          description: "Camera and microphone ready",
        });
      } catch (error: any) {
        console.error('Error accessing media devices:', error);
        
        // Still allow joining the conference without media
        logUsage(staffId, staffName, `Joined video conference without media (Room: ${roomId})`);
        
        toast({
          title: "Media Access Issue",
          description: "Please check camera/microphone permissions in your browser settings and refresh the page",
          variant: "destructive",
        });
      }
    };

    initMedia();

    return () => {
      localStream?.getTracks().forEach(track => track.stop());
    };
  }, []);

  // Initialize PeerJS connection with coordinator pattern
  useEffect(() => {
    if (!localStream) return;

    console.log(`[${new Date().toLocaleString()}] ${staffName} - Setting up peer connection`);

    const peer = new Peer({
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:global.stun.twilio.com:3478' }
        ]
      }
    });

    peer.on('open', (id) => {
      console.log(`[${new Date().toLocaleString()}] My peer ID is: ${id}`);
      setMyPeerId(id);
      myPeerIdRef.current = id;
      logUsage(staffId, staffName, `Peer connection established (ID: ${id})`);
      
      // Try to connect to coordinator to get peer list
      console.log(`[${new Date().toLocaleString()}] Attempting to connect to coordinator: ${coordinatorId}`);
      const coordinatorConn = peer.connect(coordinatorId, { reliable: true });
      
      let coordinatorTimeout = setTimeout(() => {
        console.log(`[${new Date().toLocaleString()}] Coordinator not found, becoming coordinator`);
        becomeCoordinator(peer, id);
      }, 3000);
      
      coordinatorConn.on('open', () => {
        clearTimeout(coordinatorTimeout);
        console.log(`[${new Date().toLocaleString()}] Connected to coordinator, requesting peer list`);
        coordinatorConn.send({ type: 'join', peerId: id, name: staffName });
      });
      
      coordinatorConn.on('data', (data: any) => {
        console.log(`[${new Date().toLocaleString()}] Received from coordinator:`, data);
        
        if (data.type === 'peer-list') {
          data.peers.forEach((peerInfo: { id: string; name: string }) => {
            if (peerInfo.id !== id && !connectionsRef.current.has(peerInfo.id)) {
              console.log(`[${new Date().toLocaleString()}] Calling peer: ${peerInfo.id}`);
              const call = peer.call(peerInfo.id, localStream);
              
              call.on('stream', (remoteStream) => {
                console.log(`[${new Date().toLocaleString()}] Stream from: ${peerInfo.id}`);
                connectionsRef.current.set(peerInfo.id, call);
                setPeers(prev => {
                  if (prev.find(p => p.peerId === peerInfo.id)) return prev;
                  return [...prev, { peerId: peerInfo.id, stream: remoteStream, name: peerInfo.name }];
                });
              });

              call.on('close', () => {
                connectionsRef.current.delete(peerInfo.id);
                setPeers(prev => prev.filter(p => p.peerId !== peerInfo.id));
              });
            }
          });
        } else if (data.type === 'new-peer') {
          const peerInfo = data.peer;
          if (peerInfo.id !== id && !connectionsRef.current.has(peerInfo.id)) {
            console.log(`[${new Date().toLocaleString()}] New peer notified: ${peerInfo.id}`);
            const call = peer.call(peerInfo.id, localStream);
            
            call.on('stream', (remoteStream) => {
              connectionsRef.current.set(peerInfo.id, call);
              setPeers(prev => {
                if (prev.find(p => p.peerId === peerInfo.id)) return prev;
                return [...prev, { peerId: peerInfo.id, stream: remoteStream, name: peerInfo.name }];
              });
            });

            call.on('close', () => {
              connectionsRef.current.delete(peerInfo.id);
              setPeers(prev => prev.filter(p => p.peerId !== peerInfo.id));
            });
          }
        }
      });
      
      coordinatorConn.on('error', (err) => {
        clearTimeout(coordinatorTimeout);
        console.log(`[${new Date().toLocaleString()}] Coordinator connection error, becoming coordinator`);
        becomeCoordinator(peer, id);
      });
    });
    
    function becomeCoordinator(peer: Peer, myId: string) {
      const coordinatorPeer = new Peer(coordinatorId);
      const peerList: { id: string; name: string }[] = [];
      
      coordinatorPeer.on('open', () => {
        console.log(`[${new Date().toLocaleString()}] Now acting as coordinator`);
      });
      
      coordinatorPeer.on('connection', (conn) => {
        console.log(`[${new Date().toLocaleString()}] Peer connecting:`, conn.peer);
        
        conn.on('data', (data: any) => {
          if (data.type === 'join') {
            if (!peerList.find(p => p.id === data.peerId)) {
              peerList.push({ id: data.peerId, name: data.name });
            }
            
            conn.send({ type: 'peer-list', peers: peerList.filter(p => p.id !== data.peerId) });
            console.log(`[${new Date().toLocaleString()}] Sent peer list to ${data.peerId}`);
            
            dataConnectionsRef.current.forEach((otherConn) => {
              otherConn.send({ type: 'new-peer', peer: { id: data.peerId, name: data.name } });
            });
            
            dataConnectionsRef.current.set(data.peerId, conn);
          }
        });
        
        conn.on('close', () => {
          const idx = peerList.findIndex(p => p.id === conn.peer);
          if (idx !== -1) peerList.splice(idx, 1);
          dataConnectionsRef.current.delete(conn.peer);
        });
      });
    }

    // Handle incoming calls
    peer.on('call', (call) => {
      console.log(`[${new Date().toLocaleString()}] Receiving call from ${call.peer}`);
      
      call.answer(localStream);
      
      call.on('stream', (remoteStream) => {
        console.log(`[${new Date().toLocaleString()}] Received stream from ${call.peer}`);
        
        setPeers(prevPeers => {
          if (prevPeers.find(p => p.peerId === call.peer)) {
            return prevPeers;
          }
          
          // Get peer name from room peers list
          const roomPeersKey = `room-peers-${roomId}`;
          const roomPeers = JSON.parse(localStorage.getItem(roomPeersKey) || '[]');
          const peerInfo = roomPeers.find((p: any) => p.id === call.peer);
          
          return [...prevPeers, {
            peerId: call.peer,
            stream: remoteStream,
            name: peerInfo?.name || `User ${call.peer.substring(0, 6)}`
          }];
        });
      });

      connectionsRef.current.set(call.peer, call);
    });

    peer.on('error', (error) => {
      console.error('Peer error:', error);
      toast({
        title: "Connection Error",
        description: error.message,
        variant: "destructive",
      });
    });

    peerInstance.current = peer;

    return () => {
      connectionsRef.current.forEach((conn) => conn.close());
      connectionsRef.current.clear();
      dataConnectionsRef.current.clear();
      peer.destroy();
    };
  }, [localStream, roomId, coordinatorId]);

  // Toggle audio
  const toggleAudio = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      audioTrack.enabled = !audioTrack.enabled;
      setIsAudioEnabled(audioTrack.enabled);
      
      const action = audioTrack.enabled ? 'Unmuted microphone' : 'Muted microphone';
      logUsage(staffId, staffName, action);
      console.log(`[${new Date().toLocaleString()}] ${staffName} - ${action}`);
    }
  };

  // Toggle video
  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      videoTrack.enabled = !videoTrack.enabled;
      setIsVideoEnabled(videoTrack.enabled);
      
      const action = videoTrack.enabled ? 'Enabled camera' : 'Disabled camera';
      logUsage(staffId, staffName, action);
      console.log(`[${new Date().toLocaleString()}] ${staffName} - ${action}`);
    }
  };

  // Share screen (placeholder - requires additional implementation)
  const shareScreen = async () => {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      logUsage(staffId, staffName, 'Started screen sharing');
      
      toast({
        title: "Screen Sharing",
        description: "Screen sharing started",
      });

      // Replace video track with screen track
      const videoTrack = screenStream.getVideoTracks()[0];
      const sender = peerInstance.current;
      
      videoTrack.onended = () => {
        toggleVideo();
        logUsage(staffId, staffName, 'Stopped screen sharing');
      };
    } catch (error) {
      console.error('Error sharing screen:', error);
    }
  };

  // Copy meeting link
  const copyMeetingLink = () => {
    const meetingLink = `${window.location.origin}/conference?staffId=guest&staffName=Guest%20User&roomId=${roomId}`;
    navigator.clipboard.writeText(meetingLink);
    setIsCopied(true);
    
    toast({
      title: "Link Copied",
      description: "Meeting link copied to clipboard",
    });
    
    setTimeout(() => setIsCopied(false), 2000);
  };

  // End call
  const endCall = () => {
    console.log(`[${new Date().toLocaleString()}] ${staffName} - Leaving conference`);
    logUsage(staffId, staffName, `Left video conference (Room: ${roomId})`);
    
    localStream?.getTracks().forEach(track => track.stop());
    peerInstance.current?.destroy();
    
    navigate('/');
  };

  const containerClasses = {
    full: "fixed inset-0 z-50 bg-[hsl(var(--video-bg))]",
    half: "fixed bottom-0 right-0 w-full md:w-2/3 lg:w-1/2 h-[60vh] z-40 bg-[hsl(var(--video-bg))] shadow-2xl border-t-2 border-l-2 border-border rounded-tl-lg",
    mini: "fixed bottom-4 right-4 w-80 h-60 z-40 bg-[hsl(var(--video-bg))] rounded-lg shadow-2xl border-2 border-border"
  };

  const contentClasses = {
    full: "h-screen flex flex-col p-4 overflow-y-auto",
    half: "h-full flex flex-col p-3 overflow-y-auto",
    mini: "h-full flex flex-col p-2"
  };

  return (
    <TooltipProvider>
      <div className={containerClasses[viewMode]}>
        <div className={contentClasses[viewMode]}>
          {/* Header */}
          <div className={`mx-auto mb-3 space-y-2 ${viewMode === 'full' ? 'max-w-7xl' : ''}`}>
          <Card className="bg-[hsl(var(--video-controls))] border-border/50 p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <h1 className={`font-semibold text-white truncate ${viewMode === 'mini' ? 'text-sm' : 'text-xl'}`}>{staffName}</h1>
                {viewMode !== 'mini' && <p className="text-sm text-muted-foreground">Room: {roomId}</p>}
              </div>
              <div className="flex items-center gap-2">
                {viewMode !== 'mini' && (
                  <div className="flex items-center gap-2 text-white">
                    <Users className="h-5 w-5" />
                    <span className="text-sm">{peers.length + 1}</span>
                  </div>
                )}
                {/* View Mode Controls - Always Visible */}
                <div className="flex gap-1 border-l border-border/50 pl-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        variant={viewMode === 'full' ? 'secondary' : 'outline'}
                        onClick={() => setViewMode('full')}
                        className="h-8 w-8 p-0 text-white hover:bg-white/20"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Full Page</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        variant={viewMode === 'half' ? 'secondary' : 'outline'}
                        onClick={() => setViewMode('half')}
                        className="h-8 w-8 p-0 text-white hover:bg-white/20"
                      >
                        <ScanEye className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Half Page</TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        variant={viewMode === 'mini' ? 'secondary' : 'outline'}
                        onClick={() => setViewMode('mini')}
                        className="h-8 w-8 p-0 text-white hover:bg-white/20"
                      >
                        <Minimize2 className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Mini Page</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </div>
          </Card>

        {/* Meeting Link Card - Only show in full/half mode */}
        {viewMode !== 'mini' && (
          <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20 p-3">
            <div className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground mb-1">Share Meeting Link</p>
                <p className="text-xs text-muted-foreground truncate">
                  {window.location.origin}/conference?roomId={roomId}
                </p>
              </div>
              <Button
                onClick={copyMeetingLink}
                variant="secondary"
                size="sm"
                className="flex-shrink-0"
              >
                {isCopied ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Link
                  </>
                )}
              </Button>
            </div>
          </Card>
        )}
        </div>

        {/* Video Grid */}
        <div className={`mx-auto flex-1 ${viewMode === 'full' ? 'max-w-7xl mb-6' : 'mb-2'} ${viewMode === 'mini' ? 'min-h-0' : ''}`}>
          <div className={`grid gap-2 h-full ${
            viewMode === 'mini' 
              ? 'grid-cols-1' 
              : peers.length === 0 
                ? 'grid-cols-1 max-h-[calc(100vh-200px)]' 
                : peers.length === 1 
                  ? 'grid-cols-2 max-h-[calc(100vh-200px)]' 
                  : 'grid-cols-2 lg:grid-cols-3 max-h-[calc(100vh-200px)]'
          }`}>
            {/* Local Video */}
            <Card className={`relative bg-[hsl(var(--video-controls))] border-primary/50 overflow-hidden ${viewMode === 'mini' ? 'h-full' : 'aspect-video'}`}>
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
              <p className="text-white text-sm font-medium">You</p>
            </div>
            {!isVideoEnabled && (
              <div className="absolute inset-0 flex items-center justify-center bg-[hsl(var(--video-bg))]">
                <div className="h-20 w-20 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-white text-2xl font-bold">{staffName.charAt(0)}</span>
                </div>
              </div>
            )}
          </Card>

            {/* Remote Peers - Only show in full/half mode */}
            {viewMode !== 'mini' && peers.map((peer) => (
              <RemoteVideo key={peer.peerId} peer={peer} />
            ))}
          </div>

          {peers.length === 0 && viewMode === 'full' && (
            <Card className="mt-4 p-6 text-center bg-card/50 backdrop-blur-sm border-border/50">
              <p className="text-muted-foreground">Waiting for other participants to join...</p>
              <p className="text-sm text-muted-foreground mt-2">Share your Peer ID: <span className="font-mono text-primary">{myPeerId}</span></p>
            </Card>
          )}
        </div>

        {/* Controls */}
        <div className={`flex-shrink-0 ${viewMode === 'full' ? 'fixed bottom-8 left-1/2 -translate-x-1/2' : 'mt-auto'}`}>
          <Card className="bg-[hsl(var(--video-controls))] border-border/50 p-2">
            <div className={`flex items-center ${viewMode === 'mini' ? 'gap-1' : 'gap-3'}`}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size={viewMode === 'mini' ? 'sm' : 'lg'}
                    variant={isAudioEnabled ? "secondary" : "destructive"}
                    onClick={toggleAudio}
                    className={`rounded-full p-0 ${viewMode === 'mini' ? 'h-10 w-10' : 'h-14 w-14'}`}
                  >
                    {isAudioEnabled ? <Mic className={viewMode === 'mini' ? 'h-4 w-4' : 'h-6 w-6'} /> : <MicOff className={viewMode === 'mini' ? 'h-4 w-4' : 'h-6 w-6'} />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isAudioEnabled ? 'Mute Microphone' : 'Unmute Microphone'}</TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size={viewMode === 'mini' ? 'sm' : 'lg'}
                    variant={isVideoEnabled ? "secondary" : "destructive"}
                    onClick={toggleVideo}
                    className={`rounded-full p-0 ${viewMode === 'mini' ? 'h-10 w-10' : 'h-14 w-14'}`}
                  >
                    {isVideoEnabled ? <Video className={viewMode === 'mini' ? 'h-4 w-4' : 'h-6 w-6'} /> : <VideoOff className={viewMode === 'mini' ? 'h-4 w-4' : 'h-6 w-6'} />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{isVideoEnabled ? 'Turn Off Camera' : 'Turn On Camera'}</TooltipContent>
              </Tooltip>

              {viewMode !== 'mini' && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      size="lg"
                      variant="secondary"
                      onClick={shareScreen}
                      className="rounded-full h-14 w-14 p-0"
                    >
                      <Monitor className="h-6 w-6" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Share Screen</TooltipContent>
                </Tooltip>
              )}

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size={viewMode === 'mini' ? 'sm' : 'lg'}
                    variant="destructive"
                    onClick={endCall}
                    className={`rounded-full p-0 ${viewMode === 'mini' ? 'h-10 w-10' : 'h-14 w-14'}`}
                  >
                    <PhoneOff className={viewMode === 'mini' ? 'h-4 w-4' : 'h-6 w-6'} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>End Call</TooltipContent>
              </Tooltip>
            </div>
          </Card>
        </div>
        </div>
      </div>
    </TooltipProvider>
  );
};

// Remote video component
const RemoteVideo: React.FC<{ peer: PeerConnection }> = ({ peer }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = peer.stream;
    }
  }, [peer.stream]);

  return (
    <Card className="relative aspect-video bg-[hsl(var(--video-controls))] border-border/50 overflow-hidden">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="w-full h-full object-cover"
      />
      <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-1 rounded-full">
        <p className="text-white text-sm font-medium">{peer.name}</p>
      </div>
    </Card>
  );
};

export default VideoConference;
