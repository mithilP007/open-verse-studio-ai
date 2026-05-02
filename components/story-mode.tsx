'use client';

import { useState } from 'react';
import { useStudioStore, Story, Scene, GenerationJob } from '@/lib/store';
import { Film, Plus, Trash2, GripVertical, Play, Download, Settings, ChevronRight, ChevronLeft, Music, Clapperboard, X, Wand2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export function StoryMode() {
  const { 
    stories, activeStoryId, setActiveStory, addStory, removeStory, 
    jobs, addSceneToStory, removeSceneFromStory, reorderScenes, updateStory 
  } = useStudioStore();

  const activeStory = stories.find(s => s.id === activeStoryId);
  const completedJobs = jobs.filter(j => j.status === 'completed');
  const [isExporting, setIsExporting] = useState(false);
  const [showNewStoryModal, setShowNewStoryModal] = useState(false);
  const [newStoryName, setNewStoryName] = useState('');

  const handleExport = async () => {
    if (!activeStory || activeStory.scenes.length === 0) return;
    setIsExporting(true);
    try {
      const sceneData = activeStory.scenes.map(s => {
        const job = jobs.find(j => j.id === s.jobId);
        return {
          url: job?.outputUrl,
          transition: s.transition,
          duration: s.duration
        };
      });

      const res = await fetch('/api/export-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ storyId: activeStory.id, scenes: sceneData })
      });
      const data = await res.json();
      if (data.success) {
        alert('Story exported successfully!');
      } else {
        alert('Export failed: ' + data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Export failed. Check console.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCreateStory = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (newStoryName.trim()) {
      addStory(newStoryName);
      setNewStoryName('');
      setShowNewStoryModal(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-background h-full overflow-hidden relative">
      {/* Header */}
      <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-surface/50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Film className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-bold text-lg">Story Mode</h2>
            <p className="text-xs text-muted-foreground">Sequencer & Narrative Suite</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select 
            value={activeStoryId || ''} 
            onChange={(e) => setActiveStory(e.target.value)}
            className="bg-surface border border-border rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 ring-primary/20"
          >
            <option value="" disabled>Select a Story</option>
            {stories.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <button 
            onClick={() => setShowNewStoryModal(true)}
            className="p-2 hover:bg-surface-hover rounded-lg transition-colors border border-border"
            title="New Story"
          >
            <Plus className="w-5 h-5" />
          </button>
          <button 
            disabled={!activeStory || isExporting}
            onClick={handleExport}
            className="flex items-center gap-2 bg-primary text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-primary-dark transition-all disabled:opacity-50"
          >
            {isExporting ? <span className="animate-spin text-lg">⌛</span> : <Download className="w-4 h-4" />}
            Export Movie
          </button>
        </div>
      </div>

      {!activeStory ? (
        <div className="flex-1 flex items-center justify-center text-center p-12">
          <div className="max-w-md">
            <div className="w-20 h-20 rounded-full bg-surface-hover flex items-center justify-center mx-auto mb-6">
              <Clapperboard className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No Story Active</h3>
            <p className="text-muted-foreground mb-8">Create a new story or select an existing one to start arranging your cinematic masterpiece.</p>
            <button 
              onClick={() => setShowNewStoryModal(true)}
              className="bg-primary text-white px-6 py-2.5 rounded-xl font-semibold hover:glow-primary transition-all"
            >
              Start New Story
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* Main Sequencer Area */}
          <div className="flex-1 flex flex-col p-6 overflow-hidden">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <GripVertical className="w-4 h-4 text-muted-foreground" />
                Timeline: {activeStory.name}
              </h3>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Play className="w-3 h-3" /> {activeStory.scenes.reduce((acc, s) => acc + s.duration, 0)}s total</span>
                <span className="flex items-center gap-1"><Film className="w-3 h-3" /> {activeStory.scenes.length} clips</span>
              </div>
            </div>

            <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
              <div className="flex items-start gap-4 h-full min-w-max p-2">
                {activeStory.scenes.map((scene, index) => {
                  const job = jobs.find(j => j.id === scene.jobId);
                  return (
                    <div key={scene.id} className="flex items-center">
                      <div className="relative group w-64 h-48 rounded-2xl bg-surface border border-border overflow-hidden glow-hover shadow-lg">
                        {job?.outputUrl ? (
                          <video src={job.outputUrl} className="w-full h-full object-cover" muted loop onMouseOver={e => e.currentTarget.play()} onMouseOut={e => e.currentTarget.pause()} />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-surface-hover gap-2">
                             <Film className="w-10 h-10 text-muted-foreground opacity-20" />
                             <span className="text-[10px] text-muted-foreground italic">Missing Clip</span>
                          </div>
                        )}
                        
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                           <p className="text-[11px] text-white font-medium line-clamp-2 mb-2 leading-relaxed">{job?.prompt || 'No description'}</p>
                           <div className="flex items-center justify-between">
                             <span className="text-[10px] text-white/80 bg-white/10 px-2 py-0.5 rounded-full font-mono border border-white/10">{scene.duration}s</span>
                             <button 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    removeSceneFromStory(activeStory.id, scene.id);
                                }} 
                                className="p-1.5 bg-red-500/20 hover:bg-red-500 text-red-500 hover:text-white rounded-lg transition-all"
                             >
                               <Trash2 className="w-3.5 h-3.5" />
                             </button>
                           </div>
                        </div>
                        <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 backdrop-blur-md rounded text-[9px] text-white font-black tracking-tighter border border-white/20">
                          SCENE {String(index + 1).padStart(2, '0')}
                        </div>
                      </div>

                      {index < activeStory.scenes.length - 1 && (
                        <div className="px-2 flex flex-col items-center gap-1">
                          <div className="w-8 h-0.5 bg-border rounded-full opacity-50" />
                          <div className="p-1.5 rounded-lg border border-border bg-surface-hover group cursor-pointer hover:border-primary transition-colors shadow-sm">
                            <Settings className="w-3 h-3 text-muted-foreground group-hover:text-primary" />
                          </div>
                          <div className="w-8 h-0.5 bg-border rounded-full opacity-50" />
                        </div>
                      )}
                    </div>
                  );
                })}

                <button 
                  className="w-64 h-48 rounded-2xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-3 text-muted-foreground hover:text-primary group shadow-sm"
                  onClick={() => {}} // Focus library?
                >
                  <div className="w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner">
                    <Plus className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium">Drop Clip Here</span>
                </button>
              </div>
            </div>
          </div>

          {/* Clip Library Sidebar */}
          <div className="w-80 border-l border-border bg-surface/30 flex flex-col p-6 overflow-hidden">
            <h4 className="font-bold mb-4 flex items-center gap-2">
              <ImageIcon className="w-4 h-4 text-primary" />
              Clip Library
            </h4>
            <p className="text-xs text-muted-foreground mb-6 leading-relaxed">Select completed generations to add them to your story timeline.</p>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
              {completedJobs.length === 0 && (
                <div className="py-12 text-center border border-dashed border-border rounded-2xl">
                  <Wand2 className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-xs text-muted-foreground">No completed clips.<br/>Generate some in the Create tab!</p>
                </div>
              )}
              {completedJobs.map(job => (
                <div key={job.id} className="relative group rounded-xl bg-surface border border-border overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <div className="aspect-video relative">
                    {job.thumbnailUrl ? (
                      <img src={job.thumbnailUrl} className="w-full h-full object-cover" alt="thumbnail" />
                    ) : (
                      <div className="w-full h-full bg-surface-hover flex items-center justify-center">
                         <Play className="w-8 h-8 text-muted-foreground opacity-20" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button 
                        onClick={() => addSceneToStory(activeStory.id, job.id)}
                        className="bg-primary text-white p-2 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-transform"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="text-[10px] text-foreground font-medium line-clamp-1 mb-1">{job.prompt}</p>
                    <div className="flex items-center justify-between">
                        <p className="text-[9px] text-muted-foreground/60">{formatDistanceToNow(job.createdAt)} ago</p>
                        <span className="text-[9px] font-mono text-primary/80">{job.settings.resolution}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex items-center justify-between text-xs font-medium mb-3">
                <span className="flex items-center gap-1.5"><Music className="w-3.5 h-3.5 text-accent" /> Soundtrack</span>
                <span className="px-2 py-0.5 bg-surface-hover text-muted-foreground text-[9px] rounded uppercase tracking-wider font-bold">Soon</span>
              </div>
              <div className="w-full h-12 rounded-xl border border-border border-dashed flex items-center justify-center text-[10px] text-muted-foreground italic">
                No audio track selected
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Story Modal */}
      {showNewStoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-surface border border-border rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Clapperboard className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-bold text-lg">New Story</h3>
                </div>
                <button onClick={() => setShowNewStoryModal(false)} className="p-2 hover:bg-surface-hover rounded-lg transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateStory}>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground mb-1.5 block px-1">STORY NAME</label>
                    <input 
                      autoFocus
                      type="text" 
                      value={newStoryName}
                      onChange={(e) => setNewStoryName(e.target.value)}
                      placeholder="e.g. My Sci-Fi Short Film"
                      className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 ring-primary/20 transition-all"
                    />
                  </div>
                  <div className="pt-2">
                    <button 
                      type="submit"
                      disabled={!newStoryName.trim()}
                      className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:glow-primary transition-all disabled:opacity-50 disabled:hover:shadow-none shadow-lg shadow-primary/20"
                    >
                      Create Story
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ImageIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
    </svg>
  );
}
