'use client';

import { useState, useEffect } from 'react';
import { useStudioStore } from '@/lib/store';
import { useHydrated } from '@/hooks/use-hydrated';
import { useNotifications } from '@/hooks/use-notifications';
import { useComfySocket } from '@/hooks/use-comfy-socket';
import { Sidebar } from '@/components/sidebar';
import { GenerationPanel } from '@/components/generation-panel';
import { VideoPreview } from '@/components/video-preview';
import { Gallery } from '@/components/gallery';
import { TemplateGrid } from '@/components/template-grid';
import { QueueStatus } from '@/components/queue-status';
import { SettingsPanel } from '@/components/settings-panel';
import { CharacterManager } from '@/components/character-manager';
import { CompareMode } from '@/components/compare-mode';
import { WorkflowEditor } from '@/components/workflow-editor';
import { StoryMode } from '@/components/story-mode';
import { DebugDashboard } from '@/components/debug-dashboard';
import { Menu, Wand2 } from 'lucide-react';

export default function Home() {
  useNotifications();
  const { setMessageHandler } = useComfySocket();
  const hydrated = useHydrated();
  const { activeTab, sidebarOpen, setSidebarOpen, compareJobIds, updateJob, activeJobId, jobs } = useStudioStore();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Global WebSocket message handling
  useEffect(() => {
    if (!hydrated) return;

    setMessageHandler((msg) => {
      const promptId = msg.data?.prompt_id || msg.data?.sid;
      const targetJob = jobs.find(j => j.id === promptId || j.externalId === promptId) || jobs.find(j => j.id === activeJobId) || jobs[0];
      
      if (!targetJob) return;

      if (msg.type === 'progress' && msg.data) {
        const progress = Math.round((msg.data.value / msg.data.max) * 100);
        updateJob(targetJob.id, { progress, eta: `${progress}%` });
      }
      if (msg.type === 'binary') {
        const currentFrames = targetJob.previewFrames || [];
        updateJob(targetJob.id, {
          previewFrames: [...currentFrames, msg.data as string].slice(-5)
        });
      }
      if (msg.type === 'executed' && msg.data?.output?.images?.[0]) {
        const gs = useStudioStore.getState().globalSettings;
        const imageName = msg.data.output.images[0].filename;
        const url = `http://${gs.comfyHost}:${gs.comfyPort}/view?filename=${imageName}&type=output`;
        updateJob(targetJob.id, { status: 'completed', outputUrl: url, progress: 100, completedAt: Date.now() });
        if (targetJob.id === activeJobId) {
          setPreviewUrl(url);
        }
      }
      if (msg.type === 'execution_error') {
        updateJob(targetJob.id, { status: 'failed', error: msg.data?.error || 'Unknown error' });
      }
    });
  }, [setMessageHandler, hydrated, activeJobId, jobs, updateJob]);

  // Show a loading shell until Zustand has hydrated from localStorage.
  // This prevents the server HTML (default state) from mismatching
  // the client HTML (persisted state from localStorage).
  if (!hydrated) {
    return (
      <div className="flex h-screen bg-background items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary via-accent to-accent-blue flex items-center justify-center glow-primary">
            <Wand2 className="w-7 h-7 text-white" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">Loading OpenVerse Studio…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border flex items-center justify-between px-6 glass">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-surface-hover rounded-lg transition-colors lg:hidden">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <span className="text-white font-bold text-sm">OV</span>
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight">OpenVerse Studio</h1>
                <p className="text-xs text-muted-foreground">100% Free & Open Source</p>
              </div>
            </div>
          </div>
          <QueueStatus />
        </header>

        <main className="flex-1 overflow-hidden flex">
          {activeTab === 'create' && (
            <div className="flex-1 flex">
              <div className="flex-1 flex flex-col min-w-0"><GenerationPanel onPreviewGenerated={setPreviewUrl} /></div>
              <div className="w-[480px] border-l border-border hidden xl:block"><VideoPreview previewUrl={previewUrl} /></div>
            </div>
          )}
          {activeTab === 'gallery' && <Gallery />}
          {activeTab === 'templates' && <TemplateGrid />}
          {activeTab === 'story' && <StoryMode />}
          {activeTab === 'characters' && (
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="max-w-2xl mx-auto">
                <h2 className="text-2xl font-bold mb-6">Character Manager</h2>
                <CharacterManager />
              </div>
            </div>
          )}
          {activeTab === 'settings' && <SettingsPanel />}
        </main>
      </div>

      {compareJobIds && <CompareMode />}
      <WorkflowEditor />
      <DebugDashboard />
    </div>
  );
}
