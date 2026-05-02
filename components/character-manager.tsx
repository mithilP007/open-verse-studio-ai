'use client';

import { useState, useRef } from 'react';
import { useStudioStore } from '@/lib/store';
import { UserPlus, Trash2, Check, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CharacterManager() {
  const { characters, addCharacter, removeCharacter, jobs, activeJobId, updateJob } = useStudioStore();
  const activeJob = jobs.find(j => j.id === activeJobId);
  const [name, setName] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const saveCharacter = () => {
    if (!name.trim() || !preview) return;
    addCharacter({ name: name.trim(), faceImage: preview });
    setName('');
    setPreview(null);
    setShowAdd(false);
  };

  const selectCharacter = (id: string) => {
    if (!activeJob) return;
    updateJob(activeJob.id, {
      settings: { ...activeJob.settings, characterId: id },
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          Character Consistency
        </label>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="p-1.5 hover:bg-surface-hover rounded-lg text-primary"
        >
          <UserPlus className="w-4 h-4" />
        </button>
      </div>

      {showAdd && (
        <div className="p-3 rounded-lg bg-surface-hover space-y-2">
          <input
            type="text"
            placeholder="Character name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:border-primary/50"
          >
            {preview ? (
              <img src={preview} alt="Preview" className="w-16 h-16 rounded-lg object-cover mx-auto" />
            ) : (
              <span className="text-xs text-muted-foreground">Click to upload face</span>
            )}
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
          <button
            onClick={saveCharacter}
            disabled={!name.trim() || !preview}
            className="w-full py-2 bg-primary text-white rounded-lg text-sm font-medium disabled:opacity-50"
          >
            <Check className="w-4 h-4 inline mr-1" /> Save Character
          </button>
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {characters.map((char) => (
          <button
            key={char.id}
            onClick={() => selectCharacter(char.id)}
            className={cn(
              'flex-shrink-0 flex flex-col items-center gap-1 p-2 rounded-xl border transition-all min-w-[72px]',
              activeJob?.settings.characterId === char.id
                ? 'border-primary bg-primary/10'
                : 'border-border bg-surface hover:bg-surface-hover'
            )}
          >
            <img src={char.faceImage} alt={char.name} className="w-10 h-10 rounded-full object-cover" />
            <span className="text-[10px] truncate max-w-[60px]">{char.name}</span>
          </button>
        ))}
        {characters.length === 0 && (
          <p className="text-xs text-muted-foreground py-2">No characters yet</p>
        )}
      </div>
    </div>
  );
}
