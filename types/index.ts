export type GenerationType = 'image' | 'video';
export type StylePreset = 'cinematic' | 'photorealistic' | 'anime' | 'cyberpunk' | '3d-render';

export interface GenerationJob {
  id: string;
  promptId: string;
  clientId: string;
  prompt: string;
  negativePrompt: string;
  preset: StylePreset;
  type: GenerationType;
  width: number;
  height: number;
  steps: number;
  cfg: number;
  seed: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  currentStep: number;
  totalSteps: number;
  outputs: any[];
  createdAt: string;
  completedAt?: string;
}

export interface GenerationRequest {
  id: string;
  prompt: string;
  negativePrompt: string;
  preset: StylePreset;
  type: GenerationType;
  width: number;
  height: number;
  steps: number;
  cfg: number;
  seed: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}

export interface ComfyPrompt {
  prompt: any;
  client_id: string;
}
