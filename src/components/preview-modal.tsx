"use client";

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, Sparkles, Save, Trash2, Copy } from "lucide-react";
import Image from 'next/image';
import { generateSceneDescription } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

type Media = {
  url: string;
  type: "image" | "video" | "audio";
  blob?: Blob;
};

interface PreviewModalProps {
  media: Media | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PreviewModal({ media, open, onOpenChange }: PreviewModalProps) {
  const [aiDescription, setAiDescription] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const { toast } = useToast();

  useEffect(() => {
    if (!open) {
      setAiDescription("");
      setIsGenerating(false);
      setError("");
    }
  }, [open]);

  const handleGenerateDescription = async () => {
    if (media?.type !== 'image' || !media.url) return;
    setIsGenerating(true);
    setError("");
    setAiDescription("");
    try {
      const description = await generateSceneDescription(media.url);
      setAiDescription(description);
    } catch (e: any) {
      setError(e.message || "An unknown error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    if (!media?.url || !media.blob) return;
    const a = document.createElement('a');
    a.href = media.url;
    const extension = media.type === 'image' ? 'png' : media.type === 'video' ? 'mp4' : 'mp3';
    a.download = `capture-${new Date().toISOString()}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onOpenChange(false);
    toast({
      title: "Media Saved!",
      description: "Your capture has been downloaded.",
    });
  };

  const handleCopyDescription = () => {
    navigator.clipboard.writeText(aiDescription);
    toast({
        title: "Copied!",
        description: "AI description copied to clipboard.",
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Preview</DialogTitle>
          <DialogDescription>Review your capture. You can save it or generate an AI description for images.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="rounded-lg overflow-hidden border aspect-video flex items-center justify-center bg-muted">
            {media?.type === 'image' && media.url && (
                <Image src={media.url} alt="Captured image" width={1280} height={720} className="object-contain" />
            )}
            {media?.type === 'video' && media.url && (
                <video src={media.url} controls autoPlay loop className="w-full h-full" />
            )}
            {media?.type === 'audio' && media.url && (
                <div className="p-8 w-full">
                    <audio src={media.url} controls autoPlay className="w-full" />
                </div>
            )}
            </div>
            <div className="space-y-4">
                {media?.type === 'image' && (
                    <div className="space-y-4">
                        <Button onClick={handleGenerateDescription} disabled={isGenerating} className="w-full">
                            {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            Generate Scene Description
                        </Button>
                        {isGenerating && (
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-1/3" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-4/5" />
                            </div>
                        )}
                        {error && (
                            <Alert variant="destructive">
                                <AlertTitle>Error</AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        {aiDescription && (
                            <div className="relative rounded-lg border bg-card text-card-foreground p-4 text-sm space-y-2">
                               <p className="font-semibold">AI Generated Description:</p>
                               <p className="text-muted-foreground">{aiDescription}</p>
                               <Button variant="ghost" size="icon" className="absolute top-2 right-2 h-7 w-7" onClick={handleCopyDescription}>
                                    <Copy className="h-4 w-4" />
                               </Button>
                            </div>
                        )}
                    </div>
                )}
                {media?.type !== 'image' && <div className="text-sm text-muted-foreground p-4 text-center border rounded-lg">AI Description is only available for images.</div>}
            </div>
        </div>

        <DialogFooter className="sm:justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                <Trash2 className="mr-2 h-4 w-4" />
                Discard
            </Button>
            <Button type="button" onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                Save
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
