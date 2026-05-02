'use client';

import { useCallback, useRef } from 'react';
import { useStudioStore, GenerationJob, GenerationSettings } from '@/lib/store';
import { buildVideoPrompt, calculateDimensions, getFrameCount, applyTurboDraft, applyLowVram } from '@/lib/prompt-builder';
import { v4 as uuidv4 } from 'uuid';

const DEFAULT_SETTINGS: GenerationSettings = {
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
};

export function useGeneration() {
  const store = useStudioStore();
  const abortControllerRef = useRef<AbortController | null>(null);

  const startGeneration = useCallback(async (
    prompt: string,
    negativePrompt: string,
    mode: 't2v' | 'i2v' | 'v2v' | 'template' | 'lip-sync' | 'face-swap',
    settings: Partial<GenerationSettings> = {},
    imageFile?: File,
    videoFile?: File
  ): Promise<string> => {
    
    // Validate prompt
    if (!prompt || prompt.trim().length === 0) {
      throw new Error('Prompt cannot be empty');
    }

    const jobId = uuidv4();

    // Add job to store FIRST
    store.addJob({
      id: jobId,
      prompt: prompt.trim(),
      negativePrompt: negativePrompt || '',
      mode,
      status: 'queued',
      progress: 0,
      queuePosition: 0,
      eta: 'Pending...',
      createdAt: Date.now(),
      settings: {
        ...DEFAULT_SETTINGS,
        ...settings,
        model: settings.model || 'wan22-5b',
      },
      previewFrames: [],
    });

    try {
      let imageUrl: string | undefined;
      let videoUrl: string | undefined;

      // Upload image if I2V
      if ((mode === 'i2v' || mode === 'face-swap') && imageFile) {
        const formData = new FormData();
        formData.append('image', imageFile);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url;
      }

      // Upload video if V2V
      if (mode === 'v2v' && videoFile) {
        const formData = new FormData();
        formData.append('video', videoFile);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadData = await uploadRes.json();
        videoUrl = uploadData.url;
      }

      // PREPARE PAYLOAD — Prompt goes in EXACTLY as typed
      const payload = {
        prompt: prompt.trim(),              // ← YOUR EXACT PROMPT
        negativePrompt: negativePrompt || '',
        mode,
        width: settings.resolution ? calculateDimensions(settings.resolution, settings.aspectRatio || '16:9').width : 1280,
        height: settings.resolution ? calculateDimensions(settings.resolution, settings.aspectRatio || '16:9').height : 720,
        frames: settings.duration ? getFrameCount(settings.duration, settings.targetFps || 24) : 120,
        steps: settings.steps || 30,
        cfgScale: settings.cfgScale || 7.5,
        seed: settings.seed === -1 || settings.seed === undefined ? Math.floor(Math.random() * 2147483647) : settings.seed,
        model: settings.model || 'wan22-5b',
        imageUrl,
        videoUrl,
        denoiseStrength: settings.denoiseStrength || 0.75,
        camera: settings.camera,
        loop: settings.loopGeneration || false,
        jobId,
      };

      console.log('[useGeneration] Sending payload:', JSON.stringify(payload, null, 2));

      abortControllerRef.current = new AbortController();

      // CALL API
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: abortControllerRef.current.signal,
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(err);
      }

      const data = await res.json();

      // Verify prompt echo
      if (data.prompt_original !== prompt.trim()) {
        console.error('[MISMATCH] Sent:', prompt.trim(), 'Received:', data.prompt_original);
        throw new Error('Prompt mismatch — ComfyUI received wrong text');
      }

      store.updateJob(jobId, { status: 'running', startedAt: Date.now(), externalId: data.promptId });
      return jobId;

    } catch (error: any) {
      if (error.name === 'AbortError') {
        store.updateJob(jobId, { status: 'cancelled', error: 'Cancelled by user' });
      } else {
        console.error('[Generation] Error:', error);
        store.updateJob(jobId, { status: 'failed', error: error.message });
      }
      throw error;
    }
  }, [store]);

  const cancelGeneration = useCallback(async (jobId: string) => {
    abortControllerRef.current?.abort();

    try {
      await fetch('/api/interrupt', { method: 'POST' });
    } catch (e) {
      console.error('Interrupt failed:', e);
    }

    store.updateJob(jobId, { status: 'cancelled', progress: 0 });
  }, [store]);

  return {
    startGeneration,
    cancelGeneration,
    jobs: store.jobs,
    activeJob: store.jobs.find(j => j.id === store.activeJobId),
  };
}
