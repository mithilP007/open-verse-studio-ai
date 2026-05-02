'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useStudioStore, GenerationSettings } from '@/lib/store';
import { useGeneration } from '@/hooks/use-generation';
import { useComfySocket } from '@/hooks/use-comfy-socket';
import { useKeyboardShortcuts } from '@/hooks/use-keyboard-shortcuts';
import { MotionBrush } from './motion-brush';
import { CameraControls } from './camera-controls';
import { CharacterManager } from './character-manager';
import { BatchSettings } from './batch-settings';
import { PromptEnhancer } from './prompt-enhancer';
import { NegativePresets } from './negative-presets';
import { PostProcessPanel } from './post-process-panel';
import { VramOptimizer } from './vram-optimizer';
import { 
  Sparkles, ImagePlus, X, Zap, Settings2, Wand2,
  Video, History
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { STYLE_PRESETS, MODELS, SOCIAL_PRESETS, applyLowVram } from '@/lib/prompt-builder';

interface GenerationPanelProps {
  onPreviewGenerated: (url: string | null) => void;
}

export function GenerationPanel({ onPreviewGenerated }: GenerationPanelProps) {
  useKeyboardShortcuts();
  
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [mode, setMode] = useState<'t2v' | 'i2v' | 'v2v'>('t2v');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  const [settings, setSettingsState] = useState<GenerationSettings>({
    model: 'wan22-5b',
    resolution: '720p',
    aspectRatio: '16:9',
    duration: 5,
    steps: 30,
    cfgScale: 7.5,
    seed: -1,
    style: 'cinematic',
    turboDraft: false,
    useAudio: false,
    denoiseStrength: 0.75,
    motionStrength: 1.0,
    loopGeneration: false,
    batchCount: 1,
    batchSeeds: [],
    camera: { motion: 'static', intensity: 0.5 },
    upscaling: false,
    interpolation: false,
    targetFps: 24,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const { startGeneration, cancelGeneration, activeJob } = useGeneration();
  const store = useStudioStore();
  const { promptHistory, addPromptHistory, globalSettings } = store;

  const setSettings = useCallback((updates: Partial<GenerationSettings>) => {
    setSettingsState(s => ({ ...s, ...updates }));
  }, []);

  const applySocialPreset = (presetKey: string) => {
    const preset = SOCIAL_PRESETS[presetKey];
    if (!preset) return;
    setSettings({
      aspectRatio: preset.aspectRatio,
      resolution: preset.resolution,
      duration: preset.duration,
      targetFps: preset.fps,
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    setMode('i2v');
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoFile(file);
    setMode('v2v');
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    
    let finalSettings = { ...settings };
    
    // Apply Low VRAM optimizations
    if (globalSettings.lowVramMode) {
      const optimized = applyLowVram(settings.steps, settings.resolution);
      finalSettings.steps = optimized.steps;
      finalSettings.resolution = optimized.resolution;
      finalSettings.turboDraft = true;
    }

    addPromptHistory(prompt);
    setIsGenerating(true);
    
    try {
      if (finalSettings.batchCount > 1) {
        // Batch generation: create parent + children
        const parentId = store.addJob({
          prompt, negativePrompt, mode, status: 'queued', progress: 0,
          queuePosition: 0, eta: 'Pending...', settings: finalSettings,
          previewFrames: [],
        });
        
        const childIds: string[] = [];
        for (let i = 0; i < finalSettings.batchCount; i++) {
          const seed = Math.floor(Math.random() * 2147483647);
          const childId = await startGeneration(
            prompt, negativePrompt, mode,
            { ...finalSettings, seed, batchCount: 1 },
            imageFile || undefined,
            videoFile || undefined
          );
          childIds.push(childId);
        }
        
        store.updateJob(parentId, { batchJobs: childIds });
      } else {
        await startGeneration(prompt, negativePrompt, mode, finalSettings, imageFile || undefined, videoFile || undefined);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCancel = async () => {
    if (activeJob) {
      await cancelGeneration(activeJob.id);
      setIsGenerating(false);
    }
  };

  const currentModel = MODELS[settings.model];

  return (
    <div className="flex flex-col h-full">
      {/* Mode Toggle */}
      <div className="p-6 border-b border-border">
        <div className="flex gap-2 p-1 bg-surface rounded-xl inline-flex">
          {(['t2v', 'i2v', 'v2v'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                mode === m ? 'bg-primary text-white shadow-lg' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {m === 't2v' && <><Sparkles className="w-4 h-4 inline mr-2" />Text to Video</>}
              {m === 'i2v' && <><ImagePlus className="w-4 h-4 inline mr-2" />Image to Video</>}
              {m === 'v2v' && <><Video className="w-4 h-4 inline mr-2" />Video to Video</>}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Prompt Input with Enhancer */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-muted-foreground">Prompt</label>
            <div className="flex items-center gap-2">
              <PromptEnhancer prompt={prompt} onEnhance={setPrompt} />
              <button
                onClick={() => setShowHistory(!showHistory)}
                className="p-1.5 hover:bg-surface-hover rounded-lg text-muted-foreground"
                title="Prompt History"
              >
                <History className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {showHistory && promptHistory.length > 0 && (
            <div className="p-2 rounded-lg bg-surface border border-border max-h-32 overflow-y-auto space-y-1">
              {promptHistory.slice(0, 10).map((p, i) => (
                <button
                  key={i}
                  onClick={() => { setPrompt(p); setShowHistory(false); }}
                  className="w-full text-left text-xs text-muted-foreground hover:text-primary truncate px-2 py-1 rounded hover:bg-surface-hover"
                >
                  {p}
                </button>
              ))}
            </div>
          )}

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your video scene..."
            className="w-full h-32 bg-surface border border-border rounded-xl p-4 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/50"
          />
          
          {/* Negative Prompt */}
          <div className="relative">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
            >
              <Settings2 className="w-3 h-3" />
              {showAdvanced ? 'Hide' : 'Show'} Advanced
            </button>
            
            {showAdvanced && (
              <div className="mt-2 space-y-2">
                <textarea
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  placeholder="Negative prompt..."
                  className="w-full h-20 bg-surface border border-border rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 text-muted-foreground"
                />
                {/* Fix #7: Pass value/onChange props to NegativePresets */}
                <NegativePresets value={negativePrompt} onChange={setNegativePrompt} />
              </div>
            )}
          </div>
        </div>

        {/* Media Uploads */}
        {mode === 'i2v' && (
          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground">Reference Image</label>
            <div onClick={() => fileInputRef.current?.click()} className={cn('border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer transition-all hover:border-primary/50 hover:bg-surface-hover', imagePreview && 'p-0 overflow-hidden')}>
              {imagePreview ? <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" /> : <div className="space-y-2"><ImagePlus className="w-8 h-8 mx-auto text-muted-foreground" /><p className="text-sm text-muted-foreground">Click to upload image</p></div>}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            {imagePreview && <button onClick={() => { setImageFile(null); setImagePreview(null); }} className="text-xs text-danger flex items-center gap-1"><X className="w-3 h-3" /> Remove</button>}
            
            {/* Motion Brush */}
            <MotionBrush />
          </div>
        )}

        {mode === 'v2v' && (
          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground">Source Video</label>
            <div onClick={() => videoInputRef.current?.click()} className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50">
              <Video className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">{videoFile ? videoFile.name : 'Click to upload video'}</p>
            </div>
            <input ref={videoInputRef} type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
            
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground">Denoise Strength (Style Transfer)</label>
              <input type="range" min={0.3} max={1} step={0.05} value={settings.denoiseStrength} onChange={(e) => setSettings({ denoiseStrength: Number(e.target.value) })} className="w-full accent-primary" />
              <div className="flex justify-between text-xs text-muted-foreground"><span>Subtle</span><span>{Math.round(settings.denoiseStrength * 100)}%</span><span>Creative</span></div>
            </div>
          </div>
        )}

        {/* Camera Controls */}
        <CameraControls />

        {/* Character Manager */}
        <CharacterManager />

        {/* Style Presets */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-muted-foreground">Style</label>
          <div className="grid grid-cols-4 gap-2">
            {Object.entries(STYLE_PRESETS).map(([key, style]) => (
              <button key={key} onClick={() => setSettings({ style: key })} className={cn('p-3 rounded-xl border text-sm font-medium transition-all', settings.style === key ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-surface hover:bg-surface-hover text-muted-foreground')}>
                <span className="text-lg block mb-1">{style.icon}</span>
                <span className="text-xs">{style.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Social Presets */}
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground font-medium">Platform Presets</label>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(SOCIAL_PRESETS).map(([key, preset]) => (
              <button key={key} onClick={() => applySocialPreset(key)} className="px-2.5 py-1.5 rounded-lg bg-surface-hover border border-border text-xs hover:border-primary/30 transition-colors">
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        {/* Model & Settings */}
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Model</label>
              <select value={settings.model} onChange={(e) => setSettings({ model: e.target.value })} className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                {Object.entries(MODELS).map(([key, model]) => <option key={key} value={key}>{model.name}</option>)}
              </select>
              <p className="text-xs text-muted-foreground/50">{currentModel?.description}</p>
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Resolution</label>
              <select value={settings.resolution} onChange={(e) => setSettings({ resolution: e.target.value })} className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm">
                <option value="360p">360p</option>
                <option value="540p">540p</option>
                <option value="720p">720p</option>
                <option value="1080p">1080p</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Aspect Ratio</label>
              <select value={settings.aspectRatio} onChange={(e) => setSettings({ aspectRatio: e.target.value })} className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm">
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
                <option value="1:1">1:1</option>
                <option value="4:3">4:3</option>
                <option value="21:9">21:9</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Duration</label>
              <input type="number" min={2} max={currentModel?.maxDuration || 15} value={settings.duration} onChange={(e) => setSettings({ duration: Number(e.target.value) })} className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Steps</label>
              <input type="number" min={8} max={50} value={settings.steps} onChange={(e) => setSettings({ steps: Number(e.target.value) })} className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>

          {/* Motion Strength */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Motion Strength</span>
              <span>{settings.motionStrength.toFixed(1)}x</span>
            </div>
            <input type="range" min={0.2} max={2} step={0.1} value={settings.motionStrength} onChange={(e) => setSettings({ motionStrength: Number(e.target.value) })} className="w-full accent-primary" />
          </div>

          {/* Post Processing — now prop-driven */}
          <PostProcessPanel settings={settings} onChange={setSettings} />

          {/* Batch Settings — now prop-driven */}
          <BatchSettings settings={settings} onChange={setSettings} />

          {/* VRAM Optimizer */}
          <VramOptimizer />

          {/* Turbo Draft */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border">
            <div className="flex items-center gap-3">
              <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center transition-colors', settings.turboDraft ? 'bg-warning/20 text-warning' : 'bg-surface-hover text-muted-foreground')}>
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium">Turbo Draft Mode</p>
                <p className="text-xs text-muted-foreground">60% faster generation for quick tests</p>
              </div>
            </div>
            <button onClick={() => setSettings({ turboDraft: !settings.turboDraft })} className={cn('w-12 h-6 rounded-full transition-colors relative', settings.turboDraft ? 'bg-warning' : 'bg-border')}>
              <div className={cn('w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform', settings.turboDraft ? 'translate-x-6' : 'translate-x-0.5')} />
            </button>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <div className="p-6 border-t border-border bg-surface/50">
        {activeJob?.status === 'running' || activeJob?.status === 'queued' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2"><Wand2 className="w-4 h-4 text-primary animate-pulse" />{activeJob.status === 'queued' ? 'Queued...' : 'Generating...'}</span>
              <span className="text-muted-foreground">{activeJob.progress}%</span>
            </div>
            <div className="h-2 bg-border rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500" style={{ width: `${activeJob.progress}%` }} />
            </div>
            <button onClick={handleCancel} className="w-full py-3 rounded-xl bg-danger/10 text-danger border border-danger/20 font-medium hover:bg-danger/20 transition-colors flex items-center justify-center gap-2">
              <X className="w-4 h-4" /> Cancel Generation
            </button>
          </div>
        ) : (
          <>
            {/* DEBUG: Show what will be sent to ComfyUI */}
            {prompt.trim() && (
              <div className="px-6 py-2 bg-primary/5 border border-primary/20 rounded-lg mb-4 text-left">
                <p className="text-xs text-primary font-mono opacity-80">
                  → ComfyUI will receive: "{prompt}"
                </p>
              </div>
            )}

            <button
              id="ignite-engine-btn"
              onClick={handleGenerate}
              disabled={!prompt.trim() || isGenerating}
              className={cn('w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2', prompt.trim() && !isGenerating ? 'bg-gradient-to-r from-primary to-accent text-white hover:opacity-90 glow-primary' : 'bg-surface-hover text-muted-foreground cursor-not-allowed')}
            >
              <Sparkles className="w-5 h-5" />
              Ignite Engine
              {settings.batchCount > 1 && <span className="text-sm opacity-80">({settings.batchCount}x)</span>}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
