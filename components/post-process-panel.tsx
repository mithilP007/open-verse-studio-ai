'use client';

import { ArrowUpCircle, Repeat, Gauge, Film, Type, Scissors } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GenerationSettings } from '@/lib/store';

interface PostProcessPanelProps {
  settings: GenerationSettings;
  onChange: (updates: Partial<GenerationSettings>) => void;
}

export function PostProcessPanel({ settings, onChange }: PostProcessPanelProps) {
  const toggle = (key: 'upscaling' | 'interpolation' | 'loopGeneration') => {
    onChange({ [key]: !settings[key] });
  };

  return (
    <div className="space-y-3 p-4 rounded-xl border border-border bg-surface">
      <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        <Gauge className="w-4 h-4 text-primary" />
        Post-Processing
      </label>

      <div className="grid grid-cols-2 gap-2">
        <ToggleItem
          icon={<ArrowUpCircle className="w-4 h-4" />}
          label="2x Upscale"
          active={settings.upscaling}
          onClick={() => toggle('upscaling')}
        />
        <ToggleItem
          icon={<Film className="w-4 h-4" />}
          label="Frame Interp."
          active={settings.interpolation}
          onClick={() => toggle('interpolation')}
        />
        <ToggleItem
          icon={<Repeat className="w-4 h-4" />}
          label="Loop Video"
          active={settings.loopGeneration}
          onClick={() => toggle('loopGeneration')}
        />
        <ToggleItem
          icon={<Scissors className="w-4 h-4" />}
          label="Auto-Trim"
          active={false}
          onClick={() => {}}
          disabled
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Target FPS</label>
        <select
          value={settings.targetFps}
          onChange={(e) => onChange({ targetFps: Number(e.target.value) })}
          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
        >
          <option value={24}>24 fps (Cinematic)</option>
          <option value={30}>30 fps (Standard)</option>
          <option value={60}>60 fps (Smooth)</option>
        </select>
      </div>

      {/* Text Overlay */}
      <div className="pt-2 border-t border-border space-y-2">
        <label className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Type className="w-3 h-3" />
          Text Overlay
        </label>
        <input
          type="text"
          placeholder="Enter text..."
          value={settings.textOverlay?.text || ''}
          onChange={(e) => onChange({
            textOverlay: {
              text: e.target.value,
              position: settings.textOverlay?.position || 'bottom',
              fontSize: settings.textOverlay?.fontSize || 32,
              color: settings.textOverlay?.color || '#ffffff',
            }
          })}
          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
        />
      </div>
    </div>
  );
}

function ToggleItem({ icon, label, active, onClick, disabled }: any) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex items-center gap-2 p-2.5 rounded-lg border text-xs font-medium transition-all',
        active
          ? 'border-primary bg-primary/10 text-primary'
          : 'border-border bg-background text-muted-foreground hover:bg-surface-hover',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
    >
      {icon}
      {label}
    </button>
  );
}
