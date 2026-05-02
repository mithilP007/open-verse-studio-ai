'use client';

import { useState, useEffect } from 'react';
import { useStudioStore } from '@/lib/store';
import { Activity, Server, Cpu, Network, CheckCircle, XCircle, ChevronRight, Zap, RefreshCcw, Database } from 'lucide-react';
import { cn } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

export function DebugDashboard() {
  const [isOpen, setIsOpen] = useState(false);
  const [comfyStatus, setComfyStatus] = useState<'online' | 'offline'>('offline');
  const [ollamaStatus, setOllamaStatus] = useState<'online' | 'offline'>('offline');
  const [vram, setVram] = useState({ used: 0, total: 12 });
  const { globalSettings, addJob, addStory, addSceneToStory } = useStudioStore();

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/queue');
        const data = await res.json();
        setComfyStatus(data.success ? 'online' : 'offline');
      } catch {
        setComfyStatus('offline');
      }

      try {
        const res = await fetch('/api/enhance-prompt', {
          method: 'POST',
          body: JSON.stringify({ prompt: 'test' })
        });
        setOllamaStatus(res.ok ? 'online' : 'offline');
      } catch {
        setOllamaStatus('offline');
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const seedDemoData = () => {
    const demoJobs = [
      {
        prompt: "A majestic dragon flying over a snowy mountain range, cinematic lighting",
        negativePrompt: "low quality, blurry",
        mode: "t2v" as const,
        status: "completed" as const,
        outputUrl: "https://v.v-gen.ai/showcase/dragon.mp4",
        thumbnailUrl: "https://v.v-gen.ai/showcase/dragon.jpg",
        settings: { resolution: "1080p", duration: 5, style: "cinematic" }
      },
      {
        prompt: "Cyberpunk street market at night, rain, neon signs, highly detailed",
        negativePrompt: "sunny, bright",
        mode: "t2v" as const,
        status: "completed" as const,
        outputUrl: "https://v.v-gen.ai/showcase/cyberpunk.mp4",
        thumbnailUrl: "https://v.v-gen.ai/showcase/cyberpunk.jpg",
        settings: { resolution: "1080p", duration: 8, style: "cyberpunk" }
      },
      {
          prompt: "Close up of a futuristic robot eye reflecting a galaxy",
          negativePrompt: "human, organic",
          mode: "t2v" as const,
          status: "completed" as const,
          outputUrl: "https://v.v-gen.ai/showcase/robot.mp4",
          thumbnailUrl: "https://v.v-gen.ai/showcase/robot.jpg",
          settings: { resolution: "1080p", duration: 4, style: "photorealistic" }
      }
    ];

    const jobIds = demoJobs.map(job => addJob(job as any));
    const storyId = addStory("Cinematic Demo Movie");
    jobIds.forEach(id => addSceneToStory(storyId, id));
    
    alert("Demo data seeded! Check the Gallery and Story Mode.");
  };

  const simulateGeneration = () => {
    const id = addJob({
      prompt: "Simulated futuristic landscape generation",
      negativePrompt: "low quality",
      mode: "t2v",
      status: "queued",
      progress: 0,
      queuePosition: 1,
      eta: "15s",
      settings: { resolution: "1080p", duration: 5, style: "cinematic" }
    } as any);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      if (progress <= 100) {
        useStudioStore.getState().updateJob(id, { 
          status: progress === 100 ? 'completed' : 'running', 
          progress,
          outputUrl: progress === 100 ? "https://v.v-gen.ai/showcase/dragon.mp4" : undefined,
          thumbnailUrl: progress === 100 ? "https://v.v-gen.ai/showcase/dragon.jpg" : undefined
        });
      } else {
        clearInterval(interval);
      }
    }, 1000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-3">
      {isOpen && (
        <div className="w-80 bg-surface/90 backdrop-blur-xl border border-border rounded-3xl shadow-2xl p-6 animate-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              System Health
            </h3>
            <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Live Diagnostics</span>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-background/50 border border-border">
              <div className="flex items-center gap-3">
                <Server className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">ComfyUI Node</span>
              </div>
              <div className="flex items-center gap-1.5">
                {comfyStatus === 'online' ? (
                  <>
                    <span className="text-[10px] text-green-500 font-bold">ONLINE</span>
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                  </>
                ) : (
                  <>
                    <span className="text-[10px] text-red-500 font-bold">OFFLINE</span>
                    <XCircle className="w-3.5 h-3.5 text-red-500" />
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-background/50 border border-border">
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">Ollama LLM</span>
              </div>
              <div className="flex items-center gap-1.5">
                {ollamaStatus === 'online' ? (
                  <>
                    <span className="text-[10px] text-green-500 font-bold">ONLINE</span>
                    <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                  </>
                ) : (
                  <>
                    <span className="text-[10px] text-red-500 font-bold">OFFLINE</span>
                    <XCircle className="w-3.5 h-3.5 text-red-500" />
                  </>
                )}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-background/50 border border-border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <Cpu className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">VRAM Usage</span>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground">{vram.used} / {vram.total} GB</span>
              </div>
              <div className="h-1.5 bg-surface rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-1000" 
                  style={{ width: `${(vram.used / vram.total) * 100}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={seedDemoData}
                className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-surface hover:bg-surface-hover border border-border transition-all group"
              >
                <Database className="w-4 h-4 text-primary group-hover:rotate-12 transition-transform" />
                <span className="text-[10px] font-bold uppercase tracking-tighter text-muted-foreground">Seed Data</span>
              </button>
              <button 
                onClick={simulateGeneration}
                className="flex flex-col items-center justify-center gap-2 p-3 rounded-2xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 transition-all group"
              >
                <RefreshCcw className="w-4 h-4 group-hover:rotate-180 transition-transform duration-700" />
                <span className="text-[10px] font-bold uppercase tracking-tighter">Simulate</span>
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 text-[10px] text-muted-foreground justify-center">
            <Network className="w-3 h-3" />
            <span>Endpoint: {globalSettings.comfyHost}:{globalSettings.comfyPort}</span>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300",
          isOpen ? "bg-surface border border-border rotate-90" : "bg-primary text-white hover:scale-110 active:scale-95 glow-primary"
        )}
      >
        {isOpen ? <ChevronRight className="w-6 h-6" /> : <Activity className="w-6 h-6" />}
      </button>
    </div>
  );
}
