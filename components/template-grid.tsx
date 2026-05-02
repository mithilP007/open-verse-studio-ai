'use client';

import { useState } from 'react';
import { useGeneration } from '@/hooks/use-generation';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

const TEMPLATES = [
  { id: 'ai-kiss', name: 'AI Kiss', icon: '💋', prompt: 'Two people leaning in for a gentle kiss, soft romantic lighting, cinematic close-up, shallow depth of field, emotional moment' },
  { id: 'ai-hug', name: 'AI Hug', icon: '🤗', prompt: 'Warm embrace between two people, golden hour lighting, emotional reunion, cinematic medium shot, soft bokeh background' },
  { id: 'ai-muscle', name: 'AI Muscle', icon: '💪', prompt: 'Dramatic muscle transformation, fitness motivation, gym lighting, slow motion flex, cinematic sports photography style' },
  { id: 'ai-fighting', name: 'AI Fighting', icon: '⚔️', prompt: 'Epic martial arts battle scene, dynamic camera movement, dust particles, dramatic lighting, action movie style' },
  { id: 'ai-dance', name: 'AI Dance', icon: '💃', prompt: 'Elegant dance performance, flowing fabric, dramatic stage lighting, slow motion spin, cinematic wide shot' },
  { id: 'ai-magic', name: 'AI Magic', icon: '✨', prompt: 'Wizard casting spell with glowing particles, magical atmosphere, ethereal lighting, fantasy cinematic style' },
  { id: 'ai-cyber', name: 'AI Cyberpunk', icon: '🌃', prompt: 'Cyberpunk city street at night, neon reflections on wet pavement, holographic ads, flying vehicles, blade runner aesthetic' },
  { id: 'ai-nature', name: 'AI Nature', icon: '🌿', prompt: 'Majestic waterfall in tropical jungle, sunlight through canopy, mist particles, nature documentary style, aerial drone shot' },
];

export function TemplateGrid() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const { startGeneration } = useGeneration();

  const handleUseTemplate = async (template: typeof TEMPLATES[0]) => {
    setSelectedTemplate(template.id);
    await startGeneration(template.prompt, '', 'template', {
      style: 'cinematic',
      duration: 5,
      resolution: '720p',
    });
    setSelectedTemplate(null);
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold">Templates</h2>
          <p className="text-muted-foreground text-sm mt-1">
            One-click viral video effects. Just add your subject.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {TEMPLATES.map((template) => (
            <button
              key={template.id}
              onClick={() => handleUseTemplate(template)}
              disabled={selectedTemplate === template.id}
              className={cn(
                'group relative p-6 rounded-xl border bg-surface text-left transition-all hover:border-primary/30 hover:bg-surface-hover',
                selectedTemplate === template.id && 'border-primary/50 ring-1 ring-primary/20'
              )}
            >
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                {template.icon}
              </div>
              <h3 className="font-semibold mb-1">{template.name}</h3>
              <p className="text-xs text-muted-foreground line-clamp-2">{template.prompt}</p>
              
              {selectedTemplate === template.id && (
                <div className="absolute inset-0 bg-primary/10 rounded-xl flex items-center justify-center backdrop-blur-sm">
                  <Sparkles className="w-6 h-6 text-primary animate-pulse" />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
