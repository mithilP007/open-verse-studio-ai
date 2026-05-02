import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

export function formatEta(startTime: number, progress: number): string {
  if (progress <= 0) return 'Calculating...';
  const elapsed = Date.now() - startTime;
  const total = elapsed / (progress / 100);
  const remaining = total - elapsed;
  return formatDuration(Math.ceil(remaining / 1000));
}
