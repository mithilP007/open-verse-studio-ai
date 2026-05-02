import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { prompt, host = '127.0.0.1', model = 'llama3.2' } = await req.json();
    
    // Try Ollama first
    try {
      const res = await fetch(`http://${host}:11434/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          prompt: `Enhance this video generation prompt to be more detailed and cinematic. Only return the enhanced prompt, no explanations:\n\n"${prompt}"\n\nEnhanced:`,
          stream: false,
        }),
      });
      
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({ enhanced: data.response.trim(), source: 'ollama' });
      }
    } catch (e) {
      console.log('Ollama not available, using fallback');
    }

    // Fallback: rule-based expansion
    const enhancers = [
      'highly detailed', 'professional quality', 'cinematic lighting',
      'masterpiece', '8k resolution', 'sharp focus', 'dramatic atmosphere'
    ];
    const enhanced = `${prompt}, ${enhancers.slice(0, 4).join(', ')}`;
    
    return NextResponse.json({ enhanced, source: 'fallback' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
