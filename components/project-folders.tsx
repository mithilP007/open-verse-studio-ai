'use client';

import { useState } from 'react';
import { useStudioStore } from '@/lib/store';
import { Folder, FolderPlus, Trash2, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ProjectFolders() {
  const { projects, activeProjectId, setActiveProject, addProject, removeProject } = useStudioStore();
  const [newName, useStateName] = useState('');
  const [showInput, setShowInput] = useState(false);

  const createProject = () => {
    if (!newName.trim()) return;
    addProject(newName.trim());
    useStateName('');
    setShowInput(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-muted-foreground font-medium">Projects</label>
        <button onClick={() => setShowInput(true)} className="p-1 hover:bg-surface-hover rounded">
          <FolderPlus className="w-3.5 h-3.5" />
        </button>
      </div>
      
      {showInput && (
        <div className="flex gap-1">
          <input
            autoFocus
            value={newName}
            onChange={(e) => useStateName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && createProject()}
            placeholder="Project name"
            className="flex-1 bg-background border border-border rounded px-2 py-1 text-xs"
          />
          <button onClick={createProject} className="px-2 bg-primary text-white rounded text-xs">Add</button>
        </div>
      )}

      <div className="space-y-0.5">
        <button
          onClick={() => setActiveProject(null)}
          className={cn(
            'w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors',
            !activeProjectId ? 'bg-primary/10 text-primary' : 'hover:bg-surface-hover text-muted-foreground'
          )}
        >
          <Folder className="w-3.5 h-3.5" />
          All Generations
        </button>
        {projects.map((project) => (
          <button
            key={project.id}
            onClick={() => setActiveProject(project.id)}
            className={cn(
              'w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors group',
              activeProjectId === project.id ? 'bg-primary/10 text-primary' : 'hover:bg-surface-hover text-muted-foreground'
            )}
          >
            <span className="flex items-center gap-2">
              <ChevronRight className="w-3 h-3" />
              {project.name}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); removeProject(project.id); }}
              className="opacity-0 group-hover:opacity-100 p-1 hover:text-danger transition-opacity"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </button>
        ))}
      </div>
    </div>
  );
}
