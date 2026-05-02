'use client';

import { useState } from 'react';
import { useStudioStore } from '@/lib/store';
import { MODELS } from '@/lib/prompt-builder';
import { Download, Check, HardDrive } from 'lucide-react';
import { cn } from '@/lib/utils';

const DOWNLOADABLE_MODELS = [
  { id: 'wan22-5b', name: 'Wan 2.2 5B', size: '9.5 GB', url: 'https://huggingface.co/Wan-AI/Wan2.1-T2V-5B' },
  { id: 'wan22-14b', name: 'Wan 2.2 14B', size: '26 GB', url: 'https://huggingface.co/Wan-AI/Wan2.1-T2V-14B' },
  { id: 'cogvideox-5b', name: 'CogVideoX 5B', size: '9 GB', url: 'https://huggingface.co/THUDM/CogVideoX-5b' },
  { id: 'ltx-video', name: 'LTX-Video', size: '4.5 GB', url: 'https://huggingface.co/Lightricks/LTX-Video' },
  { id: 'hunyuan-video', name: 'Hunyuan Video', size: '24 GB', url: 'https://huggingface.co/tencent/HunyuanVideo' },
];

export function ModelManager() {
  const [installed, setInstalled] = useState<string[]>(['wan22-5b']);
  const { globalSettings } = useStudioStore();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <HardDrive className="w-4 h-4" />
        <span>ComfyUI Models Directory</span>
      </div>
      
      <div className="space-y-2">
        {DOWNLOADABLE_MODELS.map((model) => {
          const isInstalled = installed.includes(model.id);
          const modelInfo = MODELS[model.id];
          
          return (
            <div
              key={model.id}
              className="flex items-center justify-between p-3 rounded-xl border border-border bg-surface"
            >
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-sm">{model.name}</h4>
                  {isInstalled && <Check className="w-4 h-4 text-success" />}
                </div>
                <p className="text-xs text-muted-foreground">{modelInfo?.description}</p>
                <p className="text-xs text-muted-foreground/50 mt-0.5">{model.size} • Min VRAM: {modelInfo?.minVram}GB</p>
              </div>
              
              <a
                href={model.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                  isInstalled
                    ? 'bg-success/10 text-success border border-success/20'
                    : 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20'
                )}
              >
                <Download className="w-3.5 h-3.5" />
                {isInstalled ? 'Installed' : 'Get'}
              </a>
            </div>
          );
        })}
      </div>
      
      <div className="p-3 rounded-lg bg-surface-hover border border-border text-xs text-muted-foreground">
        <p>Place downloaded models in:</p>
        <code className="block mt-1 font-mono text-primary">
          ComfyUI/models/diffusion_models/
        </code>
      </div>
    </div>
  );
}
