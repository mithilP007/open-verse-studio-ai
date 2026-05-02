import { GenerationSettings } from './store';

export const STYLE_PRESETS: Record<string, { name: string; prompt: string; negative: string; icon: string }> = {
  cinematic: { name: 'Cinematic', prompt: 'cinematic film still, professional color grading, dramatic lighting, shallow depth of field, anamorphic lens flare, 35mm film grain, masterpiece, best quality', negative: 'anime, cartoon, 3d render, blurry, low quality, deformed, ugly, duplicate', icon: '🎬' },
  realistic: { name: 'Realistic', prompt: 'photorealistic, hyperdetailed, 8k uhd, dslr photo, natural lighting, sharp focus, lifelike texture, masterpiece, best quality', negative: 'painting, drawing, illustration, anime, cartoon, blurry, lowres', icon: '📷' },
  anime: { name: 'Anime', prompt: 'anime style, studio ghibli, cel shaded, vibrant colors, detailed line art, beautiful composition, masterpiece, best quality', negative: 'photorealistic, 3d render, western cartoon, blurry, low quality, deformed', icon: '🎌' },
  '3d': { name: '3D Cartoon', prompt: '3d render, pixar style, octane render, subsurface scattering, soft lighting, cute, vibrant, masterpiece, best quality', negative: 'photorealistic, anime, 2d, flat, blurry, low quality, deformed', icon: '🧸' },
  cyberpunk: { name: 'Cyberpunk', prompt: 'cyberpunk, neon lights, futuristic city, rain, holographic displays, dystopian atmosphere, blade runner style, masterpiece, best quality', negative: 'fantasy, medieval, natural landscape, bright daylight, low quality, blurry', icon: '🌃' },
  fantasy: { name: 'Fantasy', prompt: 'epic fantasy, magical atmosphere, ethereal lighting, mythical creatures, enchanted forest, lord of the rings style, masterpiece, best quality', negative: 'sci-fi, modern city, cyberpunk, photorealistic portrait, low quality, blurry', icon: '🐉' },
  watercolor: { name: 'Watercolor', prompt: 'watercolor painting, soft edges, flowing pigments, artistic, impressionist, delicate brush strokes, masterpiece, best quality', negative: 'photorealistic, 3d render, sharp edges, digital art, low quality, blurry', icon: '🎨' },
  clay: { name: 'Claymation', prompt: 'claymation style, stop motion, plasticine texture, tactile, handmade look, warm lighting, aardman style, masterpiece, best quality', negative: 'photorealistic, anime, 3d cgi, smooth surfaces, low quality, blurry', icon: '🏺' },
};

export const NEGATIVE_PRESETS: Record<string, { name: string; prompt: string }> = {
  none: { name: 'None', prompt: '' },
  standard: { name: 'Standard', prompt: 'blurry, low quality, deformed, ugly, duplicate, watermark, signature, text, logo' },
  hands: { name: 'Fix Hands', prompt: 'bad anatomy, bad hands, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality, normal quality, jpeg artifacts, signature, watermark, username' },
  faces: { name: 'Fix Faces', prompt: 'deformed iris, deformed pupils, semi-realistic, cgi, 3d, render, sketch, cartoon, drawing, anime, mutated hands and fingers, deformed, blurry, bad anatomy, disfigured, poorly drawn face, mutation' },
  nsfw: { name: 'Safe Content', prompt: 'nsfw, nude, naked, explicit, suggestive, adult content' },
  video: { name: 'Video Clean', prompt: 'flickering, jittering, sudden motion changes, inconsistent lighting, watermark, text overlay, blurry frames, duplicate frames' },
};

export const CAMERA_MOTIONS: Record<string, { name: string; lora?: string; prompt: string }> = {
  static: { name: 'Static', prompt: 'static camera, locked off shot, tripod' },
  'zoom-in': { name: 'Zoom In', prompt: 'slow push in, dolly zoom, camera moving closer' },
  'zoom-out': { name: 'Zoom Out', prompt: 'slow pull out, dolly out, camera moving away' },
  'pan-left': { name: 'Pan Left', prompt: 'camera panning left, horizontal movement left' },
  'pan-right': { name: 'Pan Right', prompt: 'camera panning right, horizontal movement right' },
  'tilt-up': { name: 'Tilt Up', prompt: 'camera tilting up, vertical reveal upward' },
  'tilt-down': { name: 'Tilt Down', prompt: 'camera tilting down, vertical reveal downward' },
  orbit: { name: 'Orbit', prompt: 'orbiting camera, 360 rotation around subject, circular motion' },
  roll: { name: 'Roll', prompt: 'dutch angle, camera roll, tilted horizon' },
  shake: { name: 'Shake', prompt: 'handheld camera, subtle shake, documentary style' },
};

export const SOCIAL_PRESETS: Record<string, { name: string; aspectRatio: string; resolution: string; duration: number; fps: number }> = {
  custom: { name: 'Custom', aspectRatio: '16:9', resolution: '720p', duration: 5, fps: 24 },
  tiktok: { name: 'TikTok / Reels', aspectRatio: '9:16', resolution: '720p', duration: 5, fps: 30 },
  youtube: { name: 'YouTube Shorts', aspectRatio: '9:16', resolution: '1080p', duration: 5, fps: 30 },
  instagram: { name: 'Instagram Post', aspectRatio: '1:1', resolution: '1080p', duration: 5, fps: 24 },
  cinematic: { name: 'Cinematic', aspectRatio: '21:9', resolution: '1080p', duration: 8, fps: 24 },
};

export const RESOLUTION_MAP: Record<string, { width: number; height: number }> = {
  '360p': { width: 640, height: 360 },
  '540p': { width: 960, height: 540 },
  '720p': { width: 1280, height: 720 },
  '1080p': { width: 1920, height: 1080 },
  '4k': { width: 3840, height: 2160 },
};

export const ASPECT_RATIOS: Record<string, { width: number; height: number; label: string }> = {
  '16:9': { width: 16, height: 9, label: 'Landscape' },
  '9:16': { width: 9, height: 16, label: 'Portrait' },
  '1:1': { width: 1, height: 1, label: 'Square' },
  '4:3': { width: 4, height: 3, label: 'Standard' },
  '3:4': { width: 3, height: 4, label: 'Portrait Alt' },
  '21:9': { width: 21, height: 9, label: 'Ultrawide' },
};

export const MODELS: Record<string, { name: string; description: string; maxDuration: number; supportsI2V: boolean; supportsV2V: boolean; supportsAudio: boolean; minVram: number }> = {
  'wan21-1.3b': {
    name: 'Wan 2.1 1.3B',
    description: 'Optimized for 6GB VRAM. Best for RTX 3050/3060.',
    maxDuration: 5,
    supportsI2V: true,
    supportsV2V: false,
    supportsAudio: false,
    minVram: 6,
  },
  'ltx-video': {
    name: 'LTX-Video',
    description: 'Ultra-efficient. 4K capable on 6GB.',
    maxDuration: 8,
    supportsI2V: true,
    supportsV2V: true,
    supportsAudio: true,
    minVram: 4,
  },
  'cogvideox-5b': {
    name: 'CogVideoX 5B (CPU offload)',
    description: 'Requires CPU offloading for 6GB. Slower but works.',
    maxDuration: 6,
    supportsI2V: true,
    supportsV2V: true,
    supportsAudio: false,
    minVram: 6,
  },
};

export function buildVideoPrompt(userPrompt: string, negativePrompt: string, settings: GenerationSettings): { positive: string; negative: string } {
  // VALIDATE: User prompt must be preserved exactly
  if (!userPrompt || userPrompt.trim().length === 0) {
    throw new Error('User prompt cannot be empty');
  }

  const style = STYLE_PRESETS[settings.style] || STYLE_PRESETS.cinematic;
  const camera = CAMERA_MOTIONS[settings.camera?.motion] || CAMERA_MOTIONS.static;
  
  // START with exact user prompt — NEVER replace it
  let positive = userPrompt.trim();
  
  // APPEND style enhancements (don't prepend, don't replace)
  if (style.prompt) {
    positive += `, ${style.prompt}`;
  }

  // APPEND camera motion (if not static)
  if (settings.camera?.motion !== 'static' && camera.prompt) {
    const intensity = settings.camera.intensity || 0.5;
    const intensityWord = intensity > 0.7 ? 'dramatic' : intensity > 0.3 ? 'moderate' : 'subtle';
    positive += `, ${intensityWord} ${camera.prompt}`;
  }

  // APPEND turbo draft indicator (so model knows it's a draft)
  if (settings.turboDraft) {
    positive += ', draft quality, quick motion test';
  }

  // APPEND loop indicator
  if (settings.loopGeneration) {
    positive += ', seamless loop, cyclic motion';
  }

  // NEGATIVE: Start with user's explicit negative, fall back to style's
  let negative = negativePrompt || '';
  if (style.negative) {
    negative += negative ? `, ${style.negative}` : style.negative;
  }

  return { 
    positive: positive.trim(), 
    negative: negative.trim() 
  };
}

export function calculateDimensions(resolution: string, aspectRatio: string): { width: number; height: number } {
  const res = RESOLUTION_MAP[resolution] || RESOLUTION_MAP['720p'];
  const ar = ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS['16:9'];
  const baseWidth = res.width;
  const baseHeight = Math.round(baseWidth * (ar.height / ar.width));
  return {
    width: Math.floor(baseWidth / 8) * 8,
    height: Math.floor(baseHeight / 8) * 8,
  };
}

export function getFrameCount(duration: number, fps = 24): number {
  return Math.floor(duration * fps);
}

export function applyTurboDraft(steps: number): number {
  return Math.max(8, Math.floor(steps * 0.4));
}

export function applyLowVram(steps: number, resolution: string): { steps: number; resolution: string } {
  return {
    steps: Math.max(10, Math.floor(steps * 0.7)),
    resolution: resolution === '1080p' ? '720p' : resolution === '720p' ? '540p' : resolution,
  };
}
