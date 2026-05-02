'use client';

import { useState } from 'react';
import { useLocalLLM } from '@/hooks/use-local-llm';
import { Wand2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PromptEnhancerProps {
  prompt: string;
  onEnhance: (enhanced: string) => void;
}

export function PromptEnhancer({ prompt, onEnhance }: PromptEnhancerProps) {
  const { enhancePrompt, isEnhancing } = useLocalLLM();
  const [hover, setHover] = useState(false);

  const handleEnhance = async () => {
    const enhanced = await enhancePrompt(prompt);
    onEnhance(enhanced);
  };

  return (
    <button
      onClick={handleEnhance}
      disabled={isEnhancing || !prompt.trim()}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={cn(
        'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
        isEnhancing
          ? 'bg-primary/10 border-primary/20 text-primary animate-pulse'
          : 'bg-surface-hover border-border text-muted-foreground hover:border-primary/30 hover:text-primary'
      )}
    >
      {isEnhancing ? (
        <Sparkles className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Wand2 className={cn('w-3.5 h-3.5', hover && 'text-primary')} />
      )}
      {isEnhancing ? 'Enhancing...' : 'Enhance Prompt'}
    </button>
  );
}
