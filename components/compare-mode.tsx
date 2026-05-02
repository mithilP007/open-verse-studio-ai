'use client';

import { useStudioStore } from '@/lib/store';
import { X, Split } from 'lucide-react';

export function CompareMode() {
  const { compareJobIds, setCompareJobs, jobs } = useStudioStore();
  
  if (!compareJobIds) return null;
  
  const [leftId, rightId] = compareJobIds;
  const left = jobs.find(j => j.id === leftId);
  const right = jobs.find(j => j.id === rightId);
  
  if (!left || !right) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col">
      <div className="h-14 border-b border-border flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <Split className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Compare Generations</h3>
        </div>
        <button
          onClick={() => setCompareJobs(null)}
          className="p-2 hover:bg-surface-hover rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex-1 flex">
        <div className="flex-1 border-r border-border p-4 flex flex-col">
          <p className="text-xs text-muted-foreground mb-2 line-clamp-1">{left.prompt}</p>
          <div className="flex-1 bg-surface rounded-xl border border-border overflow-hidden">
            {left.outputUrl && (
              <img src={left.outputUrl} alt="Left" className="w-full h-full object-contain" />
            )}
          </div>
        </div>
        <div className="flex-1 p-4 flex flex-col">
          <p className="text-xs text-muted-foreground mb-2 line-clamp-1">{right.prompt}</p>
          <div className="flex-1 bg-surface rounded-xl border border-border overflow-hidden">
            {right.outputUrl && (
              <img src={right.outputUrl} alt="Right" className="w-full h-full object-contain" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
