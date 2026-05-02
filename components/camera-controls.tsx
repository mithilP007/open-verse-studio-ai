'use client';

import { useStudioStore } from '@/lib/store';
import { CAMERA_MOTIONS } from '@/lib/prompt-builder';
import { Video, Move, ZoomIn, ZoomOut, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Orbit, RotateCw, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

const motionIcons: Record<string, React.ReactNode> = {
  static: <Video className="w-4 h-4" />,
  'zoom-in': <ZoomIn className="w-4 h-4" />,
  'zoom-out': <ZoomOut className="w-4 h-4" />,
  'pan-left': <ArrowLeft className="w-4 h-4" />,
  'pan-right': <ArrowRight className="w-4 h-4" />,
  'tilt-up': <ArrowUp className="w-4 h-4" />,
  'tilt-down': <ArrowDown className="w-4 h-4" />,
  orbit: <Orbit className="w-4 h-4" />,
  roll: <RotateCw className="w-4 h-4" />,
  shake: <Activity className="w-4 h-4" />,
};

export function CameraControls() {
  const { jobs, activeJobId, updateJob } = useStudioStore();
  const activeJob = jobs.find(j => j.id === activeJobId);
  if (!activeJob) return null;

  const { camera } = activeJob.settings;

  const updateCamera = (updates: Partial<typeof camera>) => {
    updateJob(activeJob.id, {
      settings: { ...activeJob.settings, camera: { ...camera, ...updates } },
    });
  };

  return (
    <div className="space-y-3 p-4 rounded-xl border border-border bg-surface">
      <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        <Move className="w-4 h-4 text-primary" />
        Camera Movement
      </label>
      
      <div className="grid grid-cols-5 gap-1.5">
        {Object.entries(CAMERA_MOTIONS).map(([key, motion]) => (
          <button
            key={key}
            onClick={() => updateCamera({ motion: key as any })}
            className={cn(
              'flex flex-col items-center gap-1 p-2 rounded-lg text-xs transition-all border',
              camera.motion === key
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-transparent hover:bg-surface-hover text-muted-foreground'
            )}
            title={motion.name}
          >
            {motionIcons[key]}
            <span className="text-[10px]">{motion.name}</span>
          </button>
        ))}
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Intensity</span>
          <span>{Math.round(camera.intensity * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={camera.intensity * 100}
          onChange={(e) => updateCamera({ intensity: Number(e.target.value) / 100 })}
          className="w-full accent-primary"
        />
      </div>
    </div>
  );
}
