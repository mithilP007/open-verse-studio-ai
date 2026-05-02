'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { useStudioStore } from '@/lib/store';
import { Brush, Eraser, RotateCcw, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export function MotionBrush() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'brush' | 'eraser'>('brush');
  const [brushSize, setBrushSize] = useState(8);
  const [imageLoaded, setImageLoaded] = useState(false);
  const { jobs, activeJobId, updateJob } = useStudioStore();
  const activeJob = jobs.find(j => j.id === activeJobId);

  const initCanvas = useCallback((imageUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      setImageLoaded(true);
    };
    img.src = imageUrl;
  }, []);

  useEffect(() => {
    if (activeJob?.settings.imageUrl) {
      initCanvas(activeJob.settings.imageUrl);
    }
  }, [activeJob?.settings.imageUrl, initCanvas]);

  const getCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const { x, y } = getCoords(e);
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'brush') {
      ctx.strokeStyle = 'rgba(255, 50, 100, 0.8)';
      ctx.shadowBlur = 4;
      ctx.shadowColor = 'rgba(255, 50, 100, 0.5)';
    } else {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0)';
      ctx.globalCompositeOperation = 'destination-out';
    }

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const { x, y } = getCoords(e);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
    ctx?.moveTo(x, y);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = canvasRef.current?.getContext('2d');
    ctx?.beginPath();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (activeJob?.settings.imageUrl) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = activeJob.settings.imageUrl;
    }
  };

  const saveMotionMap = () => {
    const canvas = canvasRef.current;
    if (!canvas || !activeJob) return;
    
    const flowData = canvas.toDataURL('image/png');
    updateJob(activeJob.id, {
      settings: {
        ...activeJob.settings,
        motionBrush: {
          enabled: true,
          imageData: activeJob.settings.imageUrl || '',
          flowData,
        },
      },
    });
  };

  if (!activeJob?.settings.imageUrl) {
    return (
      <div className="p-4 rounded-xl border border-border bg-surface text-center text-sm text-muted-foreground">
        Upload an image in I2V mode to use Motion Brush
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
          <Brush className="w-4 h-4 text-primary" />
          Motion Brush
        </label>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setTool('brush')}
            className={cn('p-2 rounded-lg transition-colors', tool === 'brush' ? 'bg-primary/20 text-primary' : 'hover:bg-surface-hover')}
            title="Brush"
          >
            <Brush className="w-4 h-4" />
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={cn('p-2 rounded-lg transition-colors', tool === 'eraser' ? 'bg-primary/20 text-primary' : 'hover:bg-surface-hover')}
            title="Eraser"
          >
            <Eraser className="w-4 h-4" />
          </button>
          <button onClick={clearCanvas} className="p-2 hover:bg-surface-hover rounded-lg" title="Clear">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button onClick={saveMotionMap} className="p-2 bg-primary/20 text-primary rounded-lg hover:bg-primary/30" title="Apply">
            <Check className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Brush Size: {brushSize}px</label>
        <input
          type="range"
          min={2}
          max={50}
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          className="w-full accent-primary"
        />
      </div>

      <div className="relative rounded-xl border border-border overflow-hidden bg-surface">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="w-full h-auto cursor-crosshair touch-none"
          style={{ maxHeight: '400px' }}
        />
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
            Loading image...
          </div>
        )}
      </div>
      
      <p className="text-xs text-muted-foreground">
        Paint arrows to define motion direction. Red strokes indicate movement paths.
      </p>
    </div>
  );
}
