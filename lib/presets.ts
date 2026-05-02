export const PRESETS = {
  cinematic: {
    name: '🎬 Cinematic',
    description: 'Film still quality, anamorphic, color graded',
    promptPrefix: 'cinematic film still, anamorphic lens, 35mm, film grain, shallow depth of field, color graded, production still, ',
    promptSuffix: ', shot on Arri Alexa, Kodak Vision3, moody lighting',
    negativePrompt: 'blurry, deformed, watermark, text, oversaturated, amateur, flat lighting',
    width: 1920,
    height: 816,
    steps: 30,
    cfg: 3.5,
    sampler: 'euler',
    scheduler: 'simple',
    checkpoint: 'flux2-dev.safetensors',
    lora: 'cinematic_film.safetensors',
    loraStrength: 0.8,
  },
  photorealistic: {
    name: '📸 Photorealistic',
    description: 'Hyperrealistic photography, 8K detail',
    promptPrefix: 'hyperrealistic professional photography, 8k uhd, dslr, sharp focus, detailed skin texture, ',
    promptSuffix: ', studio lighting, award winning photo, highly detailed',
    negativePrompt: 'painting, drawing, illustration, 3d render, cartoon, anime, blurry, low quality',
    width: 1344,
    height: 768,
    steps: 28,
    cfg: 3.0,
    sampler: 'dpmpp_2m',
    scheduler: 'karras',
    checkpoint: 'flux2-dev.safetensors',
    lora: 'photorealistic.safetensors',
    loraStrength: 0.6,
  },
  anime: {
    name: '🎨 Anime',
    description: 'Cel-shaded, vibrant colors',
    promptPrefix: 'masterpiece, best quality, anime style, cel shaded, ',
    promptSuffix: ', vibrant colors, detailed background, studio ghibli style',
    negativePrompt: 'photorealistic, 3d render, western cartoon, lowres, bad anatomy',
    width: 1024,
    height: 1024,
    steps: 25,
    cfg: 7.0,
    sampler: 'euler_ancestral',
    scheduler: 'normal',
    checkpoint: 'flux2-dev.safetensors',
    lora: 'anime_style.safetensors',
    loraStrength: 0.9,
  },
  cyberpunk: {
    name: '🏙️ Cyberpunk',
    description: 'Neon noir, futuristic dystopia',
    promptPrefix: 'cyberpunk, neon lights, rain soaked streets, futuristic city, holographic advertisements, ',
    promptSuffix: ', blade runner style, volumetric fog, night time, cinematic',
    negativePrompt: 'daytime, sunny, medieval, natural landscape, blurry',
    width: 1920,
    height: 1080,
    steps: 30,
    cfg: 4.0,
    sampler: 'euler',
    scheduler: 'simple',
    checkpoint: 'flux2-dev.safetensors',
    lora: 'cyberpunk_neon.safetensors',
    loraStrength: 0.85,
  },
  '3d-render': {
    name: '🖼️ 3D Render',
    description: 'Octane style, studio lighting',
    promptPrefix: '3d render, octane render, cinema4d, blender, studio lighting, ',
    promptSuffix: ', subsurface scattering, ray tracing, 8k, physically based rendering',
    negativePrompt: '2d, sketch, painting, photograph, flat shading',
    width: 1024,
    height: 1024,
    steps: 28,
    cfg: 3.5,
    sampler: 'dpmpp_2m',
    scheduler: 'karras',
    checkpoint: 'flux2-dev.safetensors',
    lora: '3d_render.safetensors',
    loraStrength: 0.75,
  },
};

export const VIDEO_PRESETS = {
  text2video: {
    model: 'wan2.1_t2v_14B_bf16.safetensors',
    frames: 81,
    fps: 16,
    steps: 30,
    cfg: 6.0,
    width: 832,
    height: 480,
  },
  image2video: {
    model: 'wan2.1_i2v_14B_bf16.safetensors',
    frames: 81,
    fps: 16,
    steps: 25,
    cfg: 6.0,
    width: 832,
    height: 480,
  },
};

export const NEGATIVE_PRESETS = {
  standard: 'blurry, low quality, distorted, watermark, signature, text, out of frame, low resolution, amateur, duplicate',
  photoreal: 'painting, drawing, illustration, 3d render, cartoon, anime, unrealistic, skin artifacts, bad anatomy, bad hands, deformed iris',
  artistic: 'photorealistic, photography, realistic, camera, dslr, real life, 3d render, octane render',
  video: 'flickering, stuttering, jumping, artifacts, low frame rate, blurry motion, static, still image',
};

export function mixPresets(presetA: string, presetB: string, ratio: number = 0.5) {
  const a = PRESETS[presetA as keyof typeof PRESETS];
  const b = PRESETS[presetB as keyof typeof PRESETS];
  
  if (!a || !b) return a;
  
  return {
    ...a,
    name: `Mix: ${a.name.split(' ')[1]} + ${b.name.split(' ')[1]}`,
    promptPrefix: ratio > 0.5 ? a.promptPrefix : b.promptPrefix,
    promptSuffix: `${a.promptSuffix} ${b.promptSuffix}`,
    lora: a.lora, // Use primary LoRA
    loraStrength: ratio,
    cfg: Math.round(a.cfg * ratio + b.cfg * (1 - ratio)),
    steps: Math.round(a.steps * ratio + b.steps * (1 - ratio)),
  };
}
