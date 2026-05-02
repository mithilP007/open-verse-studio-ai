'use client';

import { useStudioStore } from '@/lib/store';
import { Play, Pause, Download, Maximize2, Film } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface VideoPreviewProps {
  previewUrl: string | null;
}

export function VideoPreview({ previewUrl }: VideoPreviewProps) {
  const { jobs, activeJobId } = useStudioStore();
  const activeJob = jobs.find((j) => j.id === activeJobId);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const latestPreview = activeJob?.previewFrames?.[activeJob.previewFrames.length - 1];
  const hasOutput = activeJob?.outputUrl || previewUrl;

  return (
    <div className="h-full flex flex-col bg-surface/30">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold text-sm">Real-Time Preview</h3>
        {activeJob?.status === 'running' && (
          <span className="px-2 py-1 bg-primary/20 text-primary text-xs rounded-full animate-pulse">
            Forming...
          </span>
        )}
      </div>

      <div className="flex-1 p-4 flex items-center justify-center">
        <div className="relative w-full aspect-video bg-surface rounded-xl border border-border overflow-hidden">
          {hasOutput ? (
            (() => {
              const url = activeJob?.outputUrl || previewUrl || '';
              const isVideo = url.toLowerCase().includes('.mp4') || url.includes('filename=') && url.toLowerCase().includes('.mp4');
              
              if (isVideo) {
                return (
                  <video 
                    src={url} 
                    className="w-full h-full object-cover" 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                  />
                );
              }
              return (
                <img 
                  src={url} 
                  alt="Generated output"
                  className="w-full h-full object-cover"
                />
              );
            })()
          ) : latestPreview ? (
            <img 
              src={latestPreview} 
              alt="Preview frame"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
              <Film className="w-12 h-12 mb-3 opacity-20" />
              <p className="text-sm">Your video will appear here</p>
              <p className="text-xs opacity-50 mt-1">Real-time frames stream in during generation</p>
            </div>
          )}

          {/* Overlay Controls */}
          {hasOutput && (
            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-3 bg-white/10 backdrop-blur rounded-full hover:bg-white/20 transition-colors"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button className="p-3 bg-white/10 backdrop-blur rounded-full hover:bg-white/20 transition-colors">
                <Download className="w-5 h-5" />
              </button>
              <button className="p-3 bg-white/10 backdrop-blur rounded-full hover:bg-white/20 transition-colors">
                <Maximize2 className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Progress Overlay */}
          {activeJob?.status === 'running' && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-border">
              <div 
                className="h-full bg-gradient-to-r from-primary to-accent transition-all"
                style={{ width: `${activeJob.progress}%` }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Job Details */}
      {activeJob && (
        <div className="p-4 border-t border-border space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Status</span>
            <span className={cn(
              'px-2 py-0.5 rounded-full font-medium',
              activeJob.status === 'completed' && 'bg-success/20 text-success',
              activeJob.status === 'running' && 'bg-primary/20 text-primary',
              activeJob.status === 'failed' && 'bg-danger/20 text-danger',
              activeJob.status === 'queued' && 'bg-warning/20 text-warning',
            )}>
              {activeJob.status.charAt(0).toUpperCase() + activeJob.status.slice(1)}
            </span>
          </div>
          
          {activeJob.eta && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">ETA</span>
              <span>{activeJob.eta}</span>
            </div>
          )}
          
          {activeJob.settings.turboDraft && (
            <div className="flex items-center gap-1 text-xs text-warning">
              <span>⚡</span>
              <span>Turbo Draft active — reduced quality for speed</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
