"use client";

import React, { useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';

interface AudioVisualizerProps {
  stream: MediaStream | null;
  className?: string;
}

export function AudioVisualizer({ stream, className }: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!stream || !canvasRef.current) return;

    const audioContext = new (window.AudioContext)();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();
    
    source.connect(analyser);
    analyser.fftSize = 256;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext('2d');
    
    if (!canvasCtx) return;

    let animationFrameId: number;

    const draw = () => {
      animationFrameId = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      const { width, height } = canvas;
      canvasCtx.clearRect(0, 0, width, height);
      
      const barWidth = (width / bufferLength) * 1.5;
      let barHeight;
      let x = 0;

      const primaryColor = resolvedTheme === 'dark' ? 'hsl(195, 37%, 53%)' : 'hsl(195, 37%, 43%)';

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] * (height / 255);
        
        canvasCtx.fillStyle = primaryColor;
        canvasCtx.fillRect(x, height - barHeight / 2, barWidth, barHeight);
        
        x += barWidth + 2;
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      audioContext.close();
    };
  }, [stream, resolvedTheme]);

  return <canvas ref={canvasRef} className={cn("w-full h-full", className)} />;
}
