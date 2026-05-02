'use client';

import { useState, useCallback } from 'react';
import { useStudioStore } from '@/lib/store';

export function useLocalLLM() {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const { globalSettings } = useStudioStore();

  const enhancePrompt = useCallback(async (prompt: string): Promise<string> => {
    if (!prompt.trim()) return prompt;
    setIsEnhancing(true);
    
    try {
      const res = await fetch('/api/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, host: globalSettings.ollamaHost, model: globalSettings.ollamaModel }),
      });
      
      if (!res.ok) throw new Error('Enhancement failed');
      const data = await res.json();
      return data.enhanced;
    } catch (e) {
      // Fallback: rule-based expansion
      return `${prompt}, highly detailed, professional quality, cinematic lighting, masterpiece, 8k resolution, sharp focus`;
    } finally {
      setIsEnhancing(false);
    }
  }, [globalSettings.ollamaHost, globalSettings.ollamaModel]);

  const describeImage = useCallback(async (imageBase64: string): Promise<string> => {
    setIsEnhancing(true);
    try {
      const res = await fetch('/api/describe-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageBase64, host: globalSettings.ollamaHost, model: globalSettings.ollamaModel }),
      });
      if (!res.ok) throw new Error('Description failed');
      const data = await res.json();
      return data.description;
    } catch (e) {
      return 'A beautiful scene';
    } finally {
      setIsEnhancing(false);
    }
  }, [globalSettings.ollamaHost, globalSettings.ollamaModel]);

  return { enhancePrompt, describeImage, isEnhancing };
}
