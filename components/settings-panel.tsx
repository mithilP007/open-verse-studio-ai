'use client';

import { useStudioStore } from '@/lib/store';
import { ModelManager } from './model-manager';
import { Save, RotateCcw, Bell, Server } from 'lucide-react';

export function SettingsPanel() {
  const { globalSettings, updateGlobalSettings } = useStudioStore();

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="mb-8">
          <h2 className="text-2xl font-bold">Settings</h2>
          <p className="text-muted-foreground text-sm mt-1">Configure your local AI pipeline</p>
        </div>

        <div className="p-6 rounded-xl border border-border bg-surface space-y-4">
          <h3 className="font-semibold flex items-center gap-2"><Server className="w-4 h-4 text-primary" />ComfyUI Connection</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Host</label>
              <input type="text" value={globalSettings.comfyHost} onChange={(e) => updateGlobalSettings({ comfyHost: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Port</label>
              <input type="number" value={globalSettings.comfyPort} onChange={(e) => updateGlobalSettings({ comfyPort: Number(e.target.value) })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
        </div>

        <div className="p-6 rounded-xl border border-border bg-surface space-y-4">
          <h3 className="font-semibold flex items-center gap-2"><RotateCcw className="w-4 h-4 text-primary" />Local LLM (Ollama)</h3>
          <p className="text-xs text-muted-foreground">For prompt enhancement and image description. Install from ollama.com</p>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Ollama Host</label>
              <input type="text" value={globalSettings.ollamaHost} onChange={(e) => updateGlobalSettings({ ollamaHost: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm" />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-muted-foreground">Model</label>
              <input type="text" value={globalSettings.ollamaModel} onChange={(e) => updateGlobalSettings({ ollamaModel: e.target.value })} className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm" />
            </div>
          </div>
        </div>

        <div className="p-6 rounded-xl border border-border bg-surface space-y-4">
          <h3 className="font-semibold flex items-center gap-2"><Bell className="w-4 h-4 text-primary" />Notifications</h3>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm">Desktop Notifications</p>
              <p className="text-xs text-muted-foreground">Alert when generation completes</p>
            </div>
            <button onClick={() => updateGlobalSettings({ notifications: !globalSettings.notifications })} className={`w-12 h-6 rounded-full transition-colors relative ${globalSettings.notifications ? 'bg-primary' : 'bg-border'}`}>
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${globalSettings.notifications ? 'translate-x-6' : 'translate-x-0.5'}`} />
            </button>
          </div>
        </div>

        <ModelManager />
      </div>
    </div>
  );
}
