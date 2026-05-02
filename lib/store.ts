import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

export type GenerationStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface CameraSettings {
  motion: 'static' | 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right' | 'tilt-up' | 'tilt-down' | 'orbit' | 'roll' | 'shake';
  intensity: number;
}

export interface MotionBrushData {
  imageData: string;
  flowData: string;
  enabled: boolean;
}

export interface CharacterProfile {
  id: string;
  name: string;
  faceImage: string;
  bodyImage?: string;
  embedding?: string;
  createdAt: number;
}

export interface GenerationJob {
  id: string;
  prompt: string;
  negativePrompt: string;
  mode: 't2v' | 'i2v' | 'v2v' | 'template' | 'lip-sync' | 'face-swap';
  status: GenerationStatus;
  progress: number;
  queuePosition: number;
  eta: string;
  createdAt: number;
  startedAt?: number;
  completedAt?: number;
  outputUrl?: string;
  externalId?: string;
  thumbnailUrl?: string;
  error?: string;
  settings: GenerationSettings;
  previewFrames: string[];
  batchJobs?: string[]; // IDs of child jobs for batch generation
  parentId?: string; // For batch children
}

export interface GenerationSettings {
  model: string;
  resolution: string;
  aspectRatio: string;
  duration: number;
  steps: number;
  cfgScale: number;
  seed: number;
  style: string;
  turboDraft: boolean;
  useAudio: boolean;
  denoiseStrength: number;
  motionStrength: number;
  loopGeneration: boolean;
  batchCount: number;
  batchSeeds: number[];
  camera: CameraSettings;
  motionBrush?: MotionBrushData;
  characterId?: string;
  videoUrl?: string;
  audioUrl?: string;
  upscaling: boolean;
  interpolation: boolean;
  targetFps: number;
  textOverlay?: {
    text: string;
    position: 'top' | 'bottom' | 'center';
    fontSize: number;
    color: string;
  };
  imageUrl?: string;
}

export interface Project {
  id: string;
  name: string;
  jobIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface Scene {
  id: string;
  jobId: string;
  duration: number;
  transition: 'cut' | 'fade' | 'cross-dissolve';
  order: number;
}

export interface Story {
  id: string;
  name: string;
  scenes: Scene[];
  createdAt: number;
  updatedAt: number;
}

interface StudioState {
  jobs: GenerationJob[];
  activeJobId: string | null;
  sidebarOpen: boolean;
  activeTab: 'create' | 'gallery' | 'templates' | 'settings' | 'characters' | 'workflows' | 'story';
  globalSettings: {
    comfyHost: string;
    comfyPort: number;
    autoSave: boolean;
    defaultModel: string;
    lowVramMode: boolean;
    notifications: boolean;
    ollamaHost: string;
    ollamaModel: string;
  };
  characters: CharacterProfile[];
  projects: Project[];
  activeProjectId: string | null;
  compareJobIds: [string, string] | null;
  promptHistory: string[];
  workflowEditorOpen: boolean;
  
  // Stories
  stories: Story[];
  activeStoryId: string | null;

  // Fix #3: addJob accepts either partial (auto-generate id) or full job (pre-built id)
  addJob: (job: Omit<GenerationJob, 'id' | 'createdAt'> | GenerationJob) => string;
  updateJob: (id: string, updates: Partial<GenerationJob>) => void;
  removeJob: (id: string) => void;
  setActiveJob: (id: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
  setActiveTab: (tab: StudioState['activeTab']) => void;
  updateGlobalSettings: (settings: Partial<StudioState['globalSettings']>) => void;
  clearCompleted: () => void;
  retryJob: (id: string) => void;
  
  // Characters
  addCharacter: (char: Omit<CharacterProfile, 'id' | 'createdAt'>) => void;
  removeCharacter: (id: string) => void;
  
  // Projects
  addProject: (name: string) => string;
  updateProject: (id: string, updates: Partial<Project>) => void;
  removeProject: (id: string) => void;
  setActiveProject: (id: string | null) => void;
  addJobToProject: (projectId: string, jobId: string) => void;
  
  // Stories
  addStory: (name: string) => string;
  updateStory: (id: string, updates: Partial<Story>) => void;
  removeStory: (id: string) => void;
  setActiveStory: (id: string | null) => void;
  addSceneToStory: (storyId: string, jobId: string) => void;
  removeSceneFromStory: (storyId: string, sceneId: string) => void;
  reorderScenes: (storyId: string, sceneIds: string[]) => void;

  // Compare
  setCompareJobs: (ids: [string, string] | null) => void;
  
  // Prompt History
  addPromptHistory: (prompt: string) => void;
  
  // Workflow Editor
  setWorkflowEditorOpen: (open: boolean) => void;
}

const defaultSettings: GenerationSettings = {
  model: 'wan21-1.3b',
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

export const useStudioStore = create<StudioState>()(
  persist(
    (set, get) => ({
      jobs: [],
      activeJobId: null,
      sidebarOpen: true,
      activeTab: 'create',
      globalSettings: {
        comfyHost: '127.0.0.1',
        comfyPort: 8188,
        autoSave: true,
        defaultModel: 'wan21-1.3b',
        lowVramMode: true,
        notifications: true,
        ollamaHost: '127.0.0.1',
        ollamaModel: 'llama3.2',
      },
      characters: [],
      projects: [],
      activeProjectId: null,
      compareJobIds: null,
      promptHistory: [],
      workflowEditorOpen: false,
      stories: [],
      activeStoryId: null,

      // Fix #3: Accept both pre-built GenerationJob and partial job objects
      addJob: (job) => {
        const id = ('id' in job && job.id) ? job.id : uuidv4();
        const newJob: GenerationJob = {
          id,
          prompt: job.prompt || '',
          negativePrompt: job.negativePrompt || '',
          mode: job.mode || 't2v',
          status: job.status || 'queued',
          progress: job.progress ?? 0,
          queuePosition: job.queuePosition ?? 0,
          eta: job.eta || 'Pending...',
          createdAt: ('createdAt' in job && job.createdAt) ? job.createdAt : Date.now(),
          startedAt: ('startedAt' in job) ? job.startedAt : undefined,
          completedAt: ('completedAt' in job) ? job.completedAt : undefined,
          outputUrl: ('outputUrl' in job) ? job.outputUrl : undefined,
          externalId: ('externalId' in job) ? job.externalId : undefined,
          thumbnailUrl: ('thumbnailUrl' in job) ? job.thumbnailUrl : undefined,
          error: ('error' in job) ? job.error : undefined,
          settings: { ...defaultSettings, ...(job.settings || {}) },
          previewFrames: job.previewFrames || [],
          batchJobs: ('batchJobs' in job) ? job.batchJobs : undefined,
          parentId: ('parentId' in job) ? job.parentId : undefined,
        };
        set((state) => ({ jobs: [newJob, ...state.jobs], activeJobId: id }));
        return id;
      },

      updateJob: (id, updates) => {
        set((state) => ({
          jobs: state.jobs.map((j) => (j.id === id ? { ...j, ...updates } : j)),
        }));
      },

      removeJob: (id) => {
        set((state) => ({
          jobs: state.jobs.filter((j) => j.id !== id),
          activeJobId: state.activeJobId === id ? null : state.activeJobId,
        }));
      },

      setActiveJob: (id) => set({ activeJobId: id }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setActiveTab: (tab) => set({ activeTab: tab }),

      updateGlobalSettings: (settings) => {
        set((state) => ({
          globalSettings: { ...state.globalSettings, ...settings },
        }));
      },

      clearCompleted: () => {
        set((state) => ({
          jobs: state.jobs.filter((j) => j.status === 'running' || j.status === 'queued'),
        }));
      },

      retryJob: (id) => {
        const job = get().jobs.find((j) => j.id === id);
        if (!job) return;
        const newId = get().addJob({
          ...job,
          status: 'queued',
          progress: 0,
          queuePosition: 0,
          eta: 'Pending...',
          previewFrames: [],
          outputUrl: undefined,
          thumbnailUrl: undefined,
          error: undefined,
          startedAt: undefined,
          completedAt: undefined,
        });
        get().removeJob(id);
        return newId;
      },

      addCharacter: (char) => {
        const id = uuidv4();
        set((state) => ({
          characters: [...state.characters, { ...char, id, createdAt: Date.now() }],
        }));
      },

      removeCharacter: (id) => {
        set((state) => ({
          characters: state.characters.filter((c) => c.id !== id),
        }));
      },

      addProject: (name) => {
        const id = uuidv4();
        set((state) => ({
          projects: [...state.projects, { id, name, jobIds: [], createdAt: Date.now(), updatedAt: Date.now() }],
        }));
        return id;
      },

      updateProject: (id, updates) => {
        set((state) => ({
          projects: state.projects.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: Date.now() } : p)),
        }));
      },

      removeProject: (id) => {
        set((state) => ({
          projects: state.projects.filter((p) => p.id !== id),
          activeProjectId: state.activeProjectId === id ? null : state.activeProjectId,
        }));
      },

      setActiveProject: (id) => set({ activeProjectId: id }),
      
      addJobToProject: (projectId, jobId) => {
        set((state) => ({
          projects: state.projects.map((p) =>
            p.id === projectId ? { ...p, jobIds: [...p.jobIds, jobId] } : p
          ),
        }));
      },

      addStory: (name) => {
        const id = uuidv4();
        set((state) => ({
          stories: [...state.stories, { id, name, scenes: [], createdAt: Date.now(), updatedAt: Date.now() }],
          activeStoryId: id,
        }));
        return id;
      },

      updateStory: (id, updates) => {
        set((state) => ({
          stories: state.stories.map((s) => (s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s)),
        }));
      },

      removeStory: (id) => {
        set((state) => ({
          stories: state.stories.filter((s) => s.id !== id),
          activeStoryId: state.activeStoryId === id ? null : state.activeStoryId,
        }));
      },

      setActiveStory: (id) => set({ activeStoryId: id }),

      addSceneToStory: (storyId, jobId) => {
        const job = get().jobs.find(j => j.id === jobId);
        if (!job) return;

        const newScene: Scene = {
          id: uuidv4(),
          jobId,
          duration: job.settings.duration || 5,
          transition: 'cut',
          order: 0,
        };

        set((state) => ({
          stories: state.stories.map((s) => {
            if (s.id === storyId) {
              const scenes = [...s.scenes, { ...newScene, order: s.scenes.length }];
              return { ...s, scenes, updatedAt: Date.now() };
            }
            return s;
          }),
        }));
      },

      removeSceneFromStory: (storyId, sceneId) => {
        set((state) => ({
          stories: state.stories.map((s) => {
            if (s.id === storyId) {
              const scenes = s.scenes
                .filter((sc) => sc.id !== sceneId)
                .map((sc, i) => ({ ...sc, order: i }));
              return { ...s, scenes, updatedAt: Date.now() };
            }
            return s;
          }),
        }));
      },

      reorderScenes: (storyId, sceneIds) => {
        set((state) => ({
          stories: state.stories.map((s) => {
            if (s.id === storyId) {
              const scenes = sceneIds
                .map((id, i) => {
                  const scene = s.scenes.find((sc) => sc.id === id);
                  return scene ? { ...scene, order: i } : null;
                })
                .filter((sc): sc is Scene => sc !== null);
              return { ...s, scenes, updatedAt: Date.now() };
            }
            return s;
          }),
        }));
      },

      setCompareJobs: (ids) => set({ compareJobIds: ids }),
      
      addPromptHistory: (prompt) => {
        if (!prompt.trim()) return;
        set((state) => ({
          promptHistory: [prompt, ...state.promptHistory.filter((p) => p !== prompt)].slice(0, 50),
        }));
      },

      setWorkflowEditorOpen: (open) => set({ workflowEditorOpen: open }),
    }),
    {
      name: 'openverse-studio-v2',
      partialize: (state) => ({
        jobs: state.jobs.filter((j) => j.status === 'completed').slice(0, 100),
        globalSettings: state.globalSettings,
        characters: state.characters,
        projects: state.projects,
        promptHistory: state.promptHistory,
        stories: state.stories,
      }),
    }
  )
);
