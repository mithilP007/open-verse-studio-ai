'use client';

import { useStudioStore } from '@/lib/store';
import { Sparkles, ImageIcon, LayoutGrid, Settings, Flame, Zap, Wand2, Users, Code } from 'lucide-react';
import { ProjectFolders } from './project-folders';
import { cn } from '@/lib/utils';

const navItems = [
  { id: 'create' as const, label: 'Create', icon: Sparkles },
  { id: 'templates' as const, label: 'Templates', icon: LayoutGrid },
  { id: 'gallery' as const, label: 'Gallery', icon: ImageIcon },
  { id: 'story' as const, label: 'Story Mode', icon: Flame },
  { id: 'characters' as const, label: 'Characters', icon: Users },
  { id: 'settings' as const, label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const { activeTab, setActiveTab, sidebarOpen, jobs, setWorkflowEditorOpen } = useStudioStore();
  const runningCount = jobs.filter(j => j.status === 'running' || j.status === 'queued').length;

  return (
    <aside className={cn('border-r border-border bg-surface flex flex-col transition-all duration-300', sidebarOpen ? 'w-72' : 'w-0 overflow-hidden')}>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary via-accent to-accent-blue flex items-center justify-center glow-primary">
            <Wand2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg">OpenVerse</h2>
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Zap className="w-3 h-3 text-warning" />v2.0.0</p>
          </div>
        </div>

        <nav className="space-y-1 mb-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button key={item.id} onClick={() => setActiveTab(item.id)} className={cn('w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all', isActive ? 'bg-primary/10 text-primary border border-primary/20' : 'text-muted-foreground hover:bg-surface-hover hover:text-foreground')}>
                <Icon className={cn('w-5 h-5', isActive && 'text-primary')} />
                <span className="flex-1 text-left">{item.label}</span>
                {item.id === 'create' && runningCount > 0 && <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full">{runningCount}</span>}
              </button>
            );
          })}
          <button onClick={() => setWorkflowEditorOpen(true)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-muted-foreground hover:bg-surface-hover hover:text-foreground">
            <Code className="w-5 h-5" />
            <span className="flex-1 text-left">Workflow Editor</span>
          </button>
        </nav>

        <ProjectFolders />
      </div>

      <div className="mt-auto p-6">
        <div className="p-4 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
          <div className="flex items-center gap-2 mb-2"><Flame className="w-4 h-4 text-accent" /><span className="text-sm font-semibold">Pro Tip</span></div>
          <p className="text-xs text-muted-foreground">Use Motion Brush + Camera Controls for precise directional movement.</p>
        </div>
      </div>
    </aside>
  );
}
