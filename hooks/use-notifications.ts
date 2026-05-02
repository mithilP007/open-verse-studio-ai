'use client';

import { useEffect } from 'react';
import { useStudioStore } from '@/lib/store';

export function useNotifications() {
  const { globalSettings, jobs } = useStudioStore();

  useEffect(() => {
    if (!globalSettings.notifications) return;
    
    const completed = jobs.filter(j => j.status === 'completed' && j.completedAt && Date.now() - j.completedAt < 5000);
    
    completed.forEach(job => {
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('OpenVerse Studio', {
          body: `Generation complete: ${job.prompt.slice(0, 50)}...`,
          icon: '/favicon.ico',
        });
      }
    });
  }, [jobs, globalSettings.notifications]);

  useEffect(() => {
    if (globalSettings.notifications && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [globalSettings.notifications]);
}
