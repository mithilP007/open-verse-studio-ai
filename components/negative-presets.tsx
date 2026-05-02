'use client';

import { NEGATIVE_PRESETS } from '@/lib/prompt-builder';
import { Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NegativePresetsProps {
  value: string;
  onChange: (value: string) => void;
}

export function NegativePresets({ value, onChange }: NegativePresetsProps) {
  const applyPreset = (presetNegative: string) => {
    if (!presetNegative) return;
    const base = value.split(',').map(s => s.trim()).filter(Boolean);
    const additions = presetNegative.split(',').map(s => s.trim()).filter(Boolean);
    const merged = Array.from(new Set([...base, ...additions]));
    onChange(merged.join(', '));
  };

  return (
    <div className="space-y-2">
      <label className="text-xs text-muted-foreground flex items-center gap-1.5">
        <Shield className="w-3 h-3" />
        Quick Negative Presets
      </label>
      <div className="flex flex-wrap gap-1.5">
        {Object.entries(NEGATIVE_PRESETS).map(([key, preset]) => {
          const isActive = preset.prompt && value.includes(preset.prompt.split(',')[0]);
          return (
            <button
              key={key}
              onClick={() => applyPreset(preset.prompt)}
              className={cn(
                'px-2.5 py-1 rounded-md text-[11px] font-medium border transition-all',
                isActive
                  ? 'bg-primary/15 border-primary/30 text-primary'
                  : 'bg-surface-hover border-border text-muted-foreground hover:text-foreground'
              )}
            >
              {preset.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
