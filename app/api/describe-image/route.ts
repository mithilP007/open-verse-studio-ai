import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { image, host = '127.0.0.1', model = 'llava' } = await req.json();
    
    try {
      const res = await fetch(`http://${host}:11434/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          prompt: 'Describe this image in detail as a video generation prompt. Be vivid and cinematic:',
          images: [image.split(',')[1]], // Remove data:image prefix
          stream: false,
        }),
      });
      
      if (res.ok) {
        const data = await res.json();
        return NextResponse.json({ description: data.response.trim(), source: 'ollama' });
      }
    } catch (e) {
      console.log('Ollama vision not available');
    }

    return NextResponse.json({ description: 'A detailed cinematic scene', source: 'fallback' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
