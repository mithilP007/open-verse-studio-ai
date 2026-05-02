'use client';

import { Layers } from 'lucide-react';
import { GenerationSettings } from '@/lib/store';

interface BatchSettingsProps {
  settings: GenerationSettings;
  onChange: (updates: Partial<GenerationSettings>) => void;
}

export function BatchSettings({ settings, onChange }: BatchSettingsProps) {
  const { batchCount } = settings;

  return (
    <div className="space-y-3 p-4 rounded-xl border border-border bg-surface">
      <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        <Layers className="w-4 h-4 text-primary" />
        Batch Generation
      </label>
      
      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Variations</span>
          <span>{batchCount}</span>
        </div>
        <input
          type="range"
          min={1}
          max={4}
          value={batchCount}
          onChange={(e) => onChange({ batchCount: Number(e.target.value) })}
          className="w-full accent-primary"
        />
        <p className="text-xs text-muted-foreground">
          Generate {batchCount} variation{batchCount > 1 ? 's' : ''} with different seeds
        </p>
      </div>
    </div>
  );
}
