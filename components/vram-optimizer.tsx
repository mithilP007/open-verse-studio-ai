'use client';

import { useStudioStore } from '@/lib/store';
import { Cpu, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export function VramOptimizer() {
  const { globalSettings, updateGlobalSettings, jobs, activeJobId, updateJob } = useStudioStore();
  const activeJob = jobs.find(j => j.id === activeJobId);

  const toggleLowVram = () => {
    const newVal = !globalSettings.lowVramMode;
    updateGlobalSettings({ lowVramMode: newVal });
    
    if (activeJob) {
      updateJob(activeJob.id, {
        settings: {
          ...activeJob.settings,
          turboDraft: newVal ? true : activeJob.settings.turboDraft,
        }
      });
    }
  };

  return (
    <div className={cn(
      'p-4 rounded-xl border transition-all',
      globalSettings.lowVramMode
        ? 'border-warning/30 bg-warning/5'
        : 'border-border bg-surface'
    )}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={cn(
            'w-10 h-10 rounded-lg flex items-center justify-center',
            globalSettings.lowVramMode ? 'bg-warning/20 text-warning' : 'bg-surface-hover text-muted-foreground'
          )}>
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-medium">Low VRAM Mode</p>
            <p className="text-xs text-muted-foreground">
              {globalSettings.lowVramMode
                ? 'Reduced quality for 8-12GB GPUs'
                : 'Full quality (24GB+ recommended)'}
            </p>
          </div>
        </div>
        <button
          onClick={toggleLowVram}
          className={cn(
            'w-12 h-6 rounded-full transition-colors relative',
            globalSettings.lowVramMode ? 'bg-warning' : 'bg-border'
          )}
        >
          <div className={cn(
            'w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform',
            globalSettings.lowVramMode ? 'translate-x-6' : 'translate-x-0.5'
          )} />
        </button>
      </div>
      
      {globalSettings.lowVramMode && (
        <div className="mt-3 pt-3 border-t border-warning/20 flex items-center gap-2 text-xs text-warning">
          <Zap className="w-3 h-3" />
          <span>Auto-enables Turbo Draft + reduces resolution by one tier</span>
        </div>
      )}
    </div>
  );
}
