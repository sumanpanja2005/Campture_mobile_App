"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Camera,
  Video,
  Mic,
  FlipHorizontal,
  Settings,
  Circle,
  Square,
  Loader2,
  AlertTriangle,
  Image as ImageIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

import { Logo } from "@/components/logo";
import { PreviewModal } from "@/components/preview-modal";
import { SettingsPanel, CaptureButtonColor } from "@/components/settings-panel";
import { AudioVisualizer } from "@/components/audio-visualizer";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

type Mode = "photo" | "video" | "audio";
type Media = {
  url: string;
  type: "image" | "video" | "audio";
  blob?: Blob;
};

export function CamptureApp() {
  const [mode, setMode] = useState<Mode>("photo");
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">(
    "environment"
  );
  const [isRecording, setIsRecording] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [capturedMedia, setCapturedMedia] = useState<Media | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isShuttering, setIsShuttering] = useState(false);

  // Settings
  const [resolution, setResolution] = useState('1280x720');
  const [captureButtonColor, setCaptureButtonColor] = useState<CaptureButtonColor>('default');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const { toast } = useToast();

  const getMedia = useCallback(async () => {
    setIsLoading(true);
    setHasCameraPermission(null);
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    try {
      const [width, height] = resolution.split('x').map(Number);
      const constraints: MediaStreamConstraints =
        mode === "audio"
          ? { audio: true, video: false }
          : {
              audio: mode === "video",
              video: {
                facingMode,
                width: { ideal: width },
                height: { ideal: height },
              },
            };
      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(newStream);
      setHasCameraPermission(true);
      if (videoRef.current && mode !== "audio") {
        videoRef.current.srcObject = newStream;
      }
    } catch (err) {
      console.error("Error accessing media devices.", err);
      toast({
        variant: 'destructive',
        title: 'Camera Access Denied',
        description: 'Please enable camera permissions in your browser settings to use this app.',
      });
      setHasCameraPermission(false);
      setStream(null);
    } finally {
      setIsLoading(false);
    }
  }, [mode, facingMode, resolution, toast]);

  useEffect(() => {
    getMedia();
    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, facingMode, resolution]);

  const handleModeChange = (newMode: string) => {
    if (isRecording) {
      toast({
        title: "Recording in progress",
        description: "Please stop recording before changing mode.",
        variant: "destructive",
      });
      return;
    }
    setMode(newMode as Mode);
  };

  const handleCapturePhoto = () => {
    if (videoRef.current && canvasRef.current && mode === "photo") {
      setIsShuttering(true);
      setTimeout(() => setIsShuttering(false), 150);
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        // Flip the image horizontally if it's from the user-facing camera.
        if (facingMode === 'user') {
          context.save();
          context.scale(-1, 1);
          context.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
          context.restore();
        } else {
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
        }
        
        canvas.toBlob((blob) => {
            if(blob) {
                const url = URL.createObjectURL(blob);
                setCapturedMedia({ url, type: "image", blob });
                setShowPreview(true);
            }
        }, 'image/png');
      }
    }
  };

  const startRecording = () => {
    if (!stream) return;
    setIsRecording(true);
    recordedChunksRef.current = [];
    const mimeType = mode === 'video' ? 'video/webm; codecs=vp9' : 'audio/webm';
    mediaRecorderRef.current = new MediaRecorder(stream, { mimeType });

    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };

    mediaRecorderRef.current.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: mimeType });
      const url = URL.createObjectURL(blob);
      setCapturedMedia({ url, type: mode, blob });
      setShowPreview(true);
      recordedChunksRef.current = [];
    };

    mediaRecorderRef.current.start();
  };

  const stopRecording = () => {
    setIsRecording(false);
    mediaRecorderRef.current?.stop();
  };

  const handleCaptureControl = () => {
    if (mode === "photo") {
      handleCapturePhoto();
    } else {
      if (isRecording) {
        stopRecording();
      } else {
        startRecording();
      }
    }
  };

  const switchCamera = () => {
    if (isRecording) {
        toast({ title: "Cannot switch camera while recording", variant: "destructive" });
        return;
    }
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };
  
  const captureButtonColorClass = {
    default: 'bg-primary/80 hover:bg-primary border-primary-foreground/20',
    accent: 'bg-accent/80 hover:bg-accent border-accent-foreground/20',
    secondary: 'bg-secondary/80 hover:bg-secondary border-secondary-foreground/20'
  }[captureButtonColor]

  const CaptureButtonIcon = isRecording ? Square : (mode === 'photo' ? Camera : (mode === 'video' ? Video : Mic));

  return (
    <>
      <div className="w-full max-w-md h-[85vh] max-h-[900px] bg-card rounded-3xl shadow-2xl overflow-hidden flex flex-col border-4 border-foreground/10">
        <header className="p-4 flex justify-between items-center bg-card/80 backdrop-blur-sm z-10 border-b">
          <Logo />
          <Button variant="ghost" size="icon" onClick={() => setShowSettings(true)}>
            <Settings className="h-5 w-5" />
          </Button>
        </header>

        <div className="flex-1 bg-muted/50 relative flex items-center justify-center overflow-hidden">
          {isLoading ? (
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          ) : mode === "audio" ? (
              <AudioVisualizer stream={stream} />
          ) : (
            <>
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={cn(
                        "w-full h-full object-cover transition-transform duration-300",
                        facingMode === "user" ? "scale-x-[-1]" : ""
                    )}
                />
                 {hasCameraPermission === false && (
                  <div className="absolute inset-0 flex items-center justify-center p-4 bg-background/80">
                    <Alert variant="destructive" className="max-w-sm">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Camera Access Denied</AlertTitle>
                      <AlertDescription>
                        Please enable camera permissions in your browser settings to use this app.
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
                <div className={cn(
                    "absolute inset-0 bg-white transition-opacity duration-150 pointer-events-none",
                    isShuttering ? "opacity-70" : "opacity-0"
                )} />
            </>
          )}
          {isRecording && <div className="absolute top-4 right-4 flex items-center gap-2 bg-destructive/80 text-destructive-foreground px-3 py-1 rounded-full text-sm font-medium">
            <Circle fill="currentColor" className="w-2 h-2" />
            REC
          </div>}
        </div>

        <footer className="p-4 space-y-4 bg-card/80 backdrop-blur-sm z-10 border-t">
          <Tabs value={mode} onValueChange={handleModeChange} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="photo"><Camera className="mr-2 h-4 w-4"/>Photo</TabsTrigger>
              <TabsTrigger value="video"><Video className="mr-2 h-4 w-4"/>Video</TabsTrigger>
              <TabsTrigger value="audio"><Mic className="mr-2 h-4 w-4"/>Audio</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex justify-around items-center h-20">
            <Button variant="outline" size="icon" className="w-14 h-14 rounded-full" aria-label="Gallery">
              <ImageIcon className="h-6 w-6" />
            </Button>

            <button
              onClick={handleCaptureControl}
              disabled={isLoading || hasCameraPermission === false}
              aria-label={isRecording ? "Stop recording" : "Start capture"}
              className={cn(
                'w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ease-in-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background',
                isRecording ? 'bg-destructive/80 hover:bg-destructive rounded-2xl' : captureButtonColorClass,
                'border-4'
              )}
            >
              <CaptureButtonIcon
                className={cn(
                  'h-8 w-8 transition-all duration-300 text-white',
                   isRecording && 'fill-white'
                )}
              />
            </button>
            
            <Button
              variant="outline"
              size="icon"
              className="w-14 h-14 rounded-full"
              onClick={switchCamera}
              disabled={mode === "audio" || isRecording || hasCameraPermission === false}
              aria-label="Switch camera"
            >
              <FlipHorizontal className="h-6 w-6" />
            </Button>
          </div>
        </footer>
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {capturedMedia && (
        <PreviewModal
          media={capturedMedia}
          open={showPreview}
          onOpenChange={setShowPreview}
        />
      )}

      <SettingsPanel
        open={showSettings}
        onOpenChange={setShowSettings}
        resolution={resolution}
        onResolutionChange={setResolution}
        captureButtonColor={captureButtonColor}
        onCaptureButtonColorChange={setCaptureButtonColor}
      />
    </>
  );
}
