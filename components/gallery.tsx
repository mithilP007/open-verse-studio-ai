'use client';

import { useStudioStore } from '@/lib/store';
import { Play, Trash2, RotateCcw, Clock, CheckCircle2, AlertCircle, GitCompare, Folder, Download, Film } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { useState } from 'react';

export function Gallery() {
  const { jobs, removeJob, retryJob, setActiveJob, compareJobIds, setCompareJobs, activeProjectId, projects } = useStudioStore();
  const [selectedForCompare, setSelectedForCompare] = useState<string | null>(null);

  const filteredJobs = activeProjectId
    ? jobs.filter(j => projects.find(p => p.id === activeProjectId)?.jobIds.includes(j.id))
    : jobs;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-success" />;
      case 'running': return <Clock className="w-4 h-4 text-primary animate-pulse" />;
      case 'queued': return <Clock className="w-4 h-4 text-warning" />;
      case 'failed': return <AlertCircle className="w-4 h-4 text-danger" />;
      default: return null;
    }
  };

  const handleCompareSelect = (jobId: string) => {
    if (!selectedForCompare) {
      setSelectedForCompare(jobId);
    } else if (selectedForCompare === jobId) {
      setSelectedForCompare(null);
    } else {
      setCompareJobs([selectedForCompare, jobId]);
      setSelectedForCompare(null);
    }
  };

  const handleExport = async (jobId: string, format: 'mp4' | 'gif') => {
    await fetch('/api/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId, format }),
    });
  };

  return (
    <div className="flex-1 p-6 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold">Gallery</h2>
            <p className="text-muted-foreground text-sm mt-1">
              {filteredJobs.filter(j => j.status === 'completed').length} completed
              {selectedForCompare && <span className="ml-2 text-primary">Select one more to compare</span>}
            </p>
          </div>
          {compareJobIds && (
            <button onClick={() => setCompareJobs(null)} className="px-3 py-1.5 rounded-lg bg-surface-hover border border-border text-xs">
              Exit Compare
            </button>
          )}
        </div>

        {filteredJobs.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <p>No generations yet. Start creating!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.map((job) => (
              <div 
                key={job.id}
                onClick={() => setActiveJob(job.id)}
                className={cn(
                  'group rounded-xl border bg-surface overflow-hidden cursor-pointer transition-all hover:border-primary/30',
                  job.status === 'running' && 'border-primary/30 ring-1 ring-primary/20',
                  selectedForCompare === job.id && 'ring-2 ring-warning'
                )}
              >
                <div className="aspect-video bg-surface-hover relative overflow-hidden">
                  {job.outputUrl ? (
                    (() => {
                      const url = job.outputUrl;
                      const isVideo = url.toLowerCase().includes('.mp4') || (url.includes('filename=') && url.toLowerCase().includes('.mp4'));
                      
                      if (isVideo) {
                        return (
                          <video 
                            src={url} 
                            className="w-full h-full object-cover" 
                            muted 
                            loop 
                            playsInline 
                            autoPlay 
                          />
                        );
                      }
                      return (
                        <img src={url} alt={job.prompt} className="w-full h-full object-cover" />
                      );
                    })()
                  ) : job.previewFrames.length > 0 ? (
                    <img src={job.previewFrames[job.previewFrames.length - 1]} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                      <Play className="w-8 h-8 opacity-20" />
                    </div>
                  )}
                  
                  <div className="absolute top-3 left-3">
                    <div className={cn('px-2 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 backdrop-blur', job.status === 'completed' && 'bg-success/20 text-success', job.status === 'running' && 'bg-primary/20 text-primary', job.status === 'failed' && 'bg-danger/20 text-danger', job.status === 'queued' && 'bg-warning/20 text-warning')}>
                      {getStatusIcon(job.status)}
                      {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                    </div>
                  </div>

                  {job.status === 'running' && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-border">
                      <div className="h-full bg-gradient-to-r from-primary to-accent transition-all" style={{ width: `${job.progress}%` }} />
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <p className="text-sm font-medium line-clamp-2 mb-2">{job.prompt}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{job.settings.style}</span>
                    <span>{formatDistanceToNow(job.createdAt, { addSuffix: true })}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border opacity-0 group-hover:opacity-100 transition-opacity">
                    {job.status === 'completed' && (
                      <>
                        <button onClick={(e) => { e.stopPropagation(); handleCompareSelect(job.id); }} className={cn('p-2 hover:bg-surface-hover rounded-lg transition-colors', selectedForCompare === job.id && 'bg-warning/20 text-warning')} title="Compare">
                          <GitCompare className="w-4 h-4" />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handleExport(job.id, 'mp4'); }} className="p-2 hover:bg-surface-hover rounded-lg" title="Export MP4">
                          <Film className="w-4 h-4" />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handleExport(job.id, 'gif'); }} className="p-2 hover:bg-surface-hover rounded-lg" title="Export GIF">
                          <Download className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {job.status === 'failed' && (
                      <button onClick={(e) => { e.stopPropagation(); retryJob(job.id); }} className="p-2 hover:bg-surface-hover rounded-lg text-warning" title="Retry">
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); removeJob(job.id); }} className="p-2 hover:bg-surface-hover rounded-lg text-danger ml-auto" title="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
