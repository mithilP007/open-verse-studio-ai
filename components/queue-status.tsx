'use client';

import { useEffect, useState } from 'react';
import { Activity, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export function QueueStatus() {
  const [queueData, setQueueData] = useState({ running: 0, pending: 0, total: 0 });
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const pollQueue = async () => {
      try {
        const res = await fetch('/api/queue');
        if (res.ok) {
          const data = await res.json();
          setQueueData(data);
          setIsConnected(true);
        }
      } catch {
        setIsConnected(false);
      }
    };

    pollQueue();
    const interval = setInterval(pollQueue, 2000);
    return () => clearInterval(interval);
  }, []);

  if (!isConnected) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-danger/10 text-danger text-xs border border-danger/20">
        <Activity className="w-3 h-3" />
        Offline
      </div>
    );
  }

  if (queueData.total === 0) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-success/10 text-success text-xs border border-success/20">
        <Activity className="w-3 h-3" />
        Ready
      </div>
    );
  }

  return (
    <div className={cn(
      "flex items-center gap-3 px-4 py-2 rounded-xl border text-xs animate-pulse-slow",
      queueData.running > 0 
        ? "bg-primary/10 border-primary/20 text-primary" 
        : "bg-warning/10 border-warning/20 text-warning"
    )}>
      <Clock className="w-3.5 h-3.5" />
      <div className="flex items-center gap-2">
        {queueData.running > 0 && (
          <span className="font-semibold">{queueData.running} running</span>
        )}
        {queueData.pending > 0 && (
          <span className="text-muted-foreground">
            {queueData.pending} in queue
          </span>
        )}
      </div>
    </div>
  );
}
