import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      prompt,
      negativePrompt = '',
      mode = 't2v',
      width = 512,        // Lower for 6GB
      height = 512,       // Lower for 6GB
      frames = 81,        // ~3.3s at 24fps
      steps = 20,         // Reduced for speed
      cfgScale = 7.0,
      seed = -1,
      model = 'wan21-1.3b',
      imageUrl,
      denoiseStrength = 0.7,
      camera,
      loop = false,
      jobId,
    } = body;

    if (!prompt?.trim()) {
      return NextResponse.json({ error: 'Prompt required' }, { status: 400 });
    }

    const userPrompt = prompt.trim();

    // 6GB VRAM optimizations
    const optimizedWidth = Math.min(width, 512);
    const optimizedHeight = Math.min(height, 512);
    const optimizedSteps = Math.min(steps, 20);
    const optimizedFrames = Math.min(frames, 81); // Max 3.3s for 6GB

    // Build prompt with camera
    let finalPrompt = userPrompt;
    if (camera?.motion && camera.motion !== 'static') {
      const motions: Record<string, string> = {
        'zoom-in': 'slow zoom in',
        'zoom-out': 'slow zoom out',
        'pan-left': 'camera panning left',
        'pan-right': 'camera panning right',
        'tilt-up': 'camera tilting up',
        'tilt-down': 'camera tilting down',
        'orbit': 'orbiting camera',
        'roll': 'dutch angle',
        'shake': 'handheld camera',
      };
      finalPrompt += `, ${motions[camera.motion] || ''}`;
    }
    if (loop) finalPrompt += ', seamless loop';

    // Wan 2.1 1.3B optimized workflow
    const workflow: Record<string, any> = {
      // Load model (1.3B fits in 6GB)
      "1": {
        inputs: {
          model_name: "Wan2.1-T2V-1.3B/Wan2.1_VAE.pth",
        },
        class_type: "UNETLoader",
      },

      // Positive prompt
      "2": {
        inputs: {
          text: finalPrompt,
          clip: ["3", 0],
        },
        class_type: "CLIPTextEncode",
      },

      // Negative prompt
      "3": {
        inputs: {
          text: negativePrompt || "blurry, low quality, deformed",
          clip: ["3", 0],
        },
        class_type: "CLIPTextEncode",
      },

      // CLIP loader
      "4": {
        inputs: {
          clip_name: "umt5-xxl",
        },
        class_type: "CLIPLoader",
      },

      // Empty latent (T2V) or image encoded (I2V)
      "5": mode === 'i2v' && imageUrl ? {
        inputs: {
          image: imageUrl,
        },
        class_type: "LoadImage",
      } : {
        inputs: {
          width: optimizedWidth,
          height: optimizedHeight,
          length: optimizedFrames,
          batch_size: 1,
        },
        class_type: "EmptyHunyuanLatentVideo",
      },

      // VAE Encode for I2V
      "6": mode === 'i2v' ? {
        inputs: {
          pixels: ["5", 0],
          vae: ["7", 0],
        },
        class_type: "VAEEncode",
      } : undefined,

      // VAE loader
      "7": {
        inputs: {
          vae_name: "Wan2.1-VAE-1.3B/Wan2.1_VAE.pth",
        },
        class_type: "VAELoader",
      },

      // KSampler (optimized for 6GB)
      "8": {
        inputs: {
          seed: seed === -1 ? Math.floor(Math.random() * 2147483647) : seed,
          steps: optimizedSteps,
          cfg: cfgScale,
          sampler_name: "uni_pc",        // Memory efficient
          scheduler: "simple",
          denoise: mode === 'i2v' ? denoiseStrength : 1.0,
          model: ["1", 0],
          positive: ["2", 0],
          negative: ["3", 0],
          latent_image: mode === 'i2v' ? ["6", 0] : ["5", 0],
        },
        class_type: "KSampler",
      },

      // VAE Decode
      "9": {
        inputs: {
          samples: ["8", 0],
          vae: ["7", 0],
        },
        class_type: "VAEDecode",
      },

      // Video combine (frames to MP4)
      "10": {
        inputs: {
          frame_rate: 24,
          loop_count: 0,
          filename_prefix: `openverse_${jobId}`,
          format: "video/h264-mp4",
          pix_fmt: "yuv420p",
          crf: 28,                      // Smaller file for 6GB
          images: ["9", 0],
        },
        class_type: "VHS_VideoCombine",
      },
    };

    // Remove undefined nodes
    Object.keys(workflow).forEach(key => {
      if (workflow[key] === undefined) delete workflow[key];
    });

    // Renumber nodes sequentially for ComfyUI
    const renumbered: Record<string, any> = {};
    const oldToNew: Record<string, string> = {};
    let newId = 1;
    
    Object.keys(workflow).forEach(oldId => {
      oldToNew[oldId] = String(newId);
      renumbered[String(newId)] = workflow[oldId];
      newId++;
    });

    // Fix internal references
    Object.values(renumbered).forEach((node: any) => {
      if (node.inputs) {
        Object.keys(node.inputs).forEach(inputKey => {
          const val = node.inputs[inputKey];
          if (Array.isArray(val) && val.length === 2 && oldToNew[val[0]]) {
            node.inputs[inputKey] = [oldToNew[val[0]], val[1]];
          }
        });
      }
    });

    console.log(`[6GB MODE] Prompt: "${finalPrompt}"`);
    console.log(`[6GB MODE] Resolution: ${optimizedWidth}x${optimizedHeight}`);
    console.log(`[6GB MODE] Frames: ${optimizedFrames} (~${(optimizedFrames/24).toFixed(1)}s)`);
    console.log(`[6GB MODE] Steps: ${optimizedSteps}`);

    // Send to ComfyUI
    const comfyRes = await fetch('http://127.0.0.1:8188/prompt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: renumbered,
        extra_data: { extra_pnginfo: { workflow: renumbered } }
      }),
    });

    if (!comfyRes.ok) {
      const err = await comfyRes.text();
      throw new Error(`ComfyUI error: ${err}`);
    }

    const result = await comfyRes.json();

    return NextResponse.json({
      success: true,
      promptId: result.prompt_id,
      number: result.number,
      prompt_sent: finalPrompt,
      prompt_original: userPrompt,
      settings: {
        width: optimizedWidth,
        height: optimizedHeight,
        frames: optimizedFrames,
        steps: optimizedSteps,
        model: 'wan21-1.3b',
      },
    });

  } catch (error: any) {
    console.error('[6GB API] Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
