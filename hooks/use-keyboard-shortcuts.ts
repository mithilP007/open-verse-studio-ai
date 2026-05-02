'use client';

import { useHotkeys } from 'react-hotkeys-hook';
import { useGeneration } from './use-generation';
import { useStudioStore } from '@/lib/store';

export function useKeyboardShortcuts() {
  const { activeJob, cancelGeneration } = useGeneration();
  const { activeTab, setActiveTab, setSidebarOpen, sidebarOpen } = useStudioStore();

  useHotkeys('ctrl+enter', (e) => {
    e.preventDefault();
    document.getElementById('ignite-engine-btn')?.click();
  }, { enableOnFormTags: true });

  useHotkeys('escape', () => {
    if (activeJob?.status === 'running' || activeJob?.status === 'queued') {
      cancelGeneration(activeJob.id);
    }
  });

  useHotkeys('ctrl+1', () => setActiveTab('create'));
  useHotkeys('ctrl+2', () => setActiveTab('templates'));
  useHotkeys('ctrl+3', () => setActiveTab('gallery'));
  useHotkeys('ctrl+4', () => setActiveTab('settings'));
  useHotkeys('ctrl+b', () => setSidebarOpen(!sidebarOpen));
  useHotkeys('ctrl+shift+c', () => {
    if (activeJob) {
      navigator.clipboard.writeText(activeJob.prompt);
    }
  });
}
