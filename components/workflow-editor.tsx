'use client';

import { useState } from 'react';
import { useStudioStore } from '@/lib/store';
import { Code, Save, RotateCcw } from 'lucide-react';

export function WorkflowEditor() {
  const { workflowEditorOpen, setWorkflowEditorOpen } = useStudioStore();
  const [json, setJson] = useState('{}');
  const [error, setError] = useState('');

  if (!workflowEditorOpen) return null;

  const formatJson = () => {
    try {
      const parsed = JSON.parse(json);
      setJson(JSON.stringify(parsed, null, 2));
      setError('');
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col">
      <div className="h-14 border-b border-border flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <Code className="w-5 h-5 text-primary" />
          <h3 className="font-semibold">Workflow JSON Editor</h3>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={formatJson} className="p-2 hover:bg-surface-hover rounded-lg text-xs flex items-center gap-1">
            <RotateCcw className="w-4 h-4" /> Format
          </button>
          <button className="p-2 bg-primary/10 text-primary rounded-lg text-xs flex items-center gap-1">
            <Save className="w-4 h-4" /> Save
          </button>
          <button onClick={() => setWorkflowEditorOpen(false)} className="p-2 hover:bg-surface-hover rounded-lg">
            Close
          </button>
        </div>
      </div>
      
      <div className="flex-1 flex">
        <textarea
          value={json}
          onChange={(e) => setJson(e.target.value)}
          className="flex-1 bg-surface p-4 font-mono text-xs resize-none focus:outline-none text-foreground"
          spellCheck={false}
        />
      </div>
      
      {error && (
        <div className="h-8 bg-danger/10 text-danger text-xs flex items-center px-6 border-t border-danger/20">
          {error}
        </div>
      )}
    </div>
  );
}
