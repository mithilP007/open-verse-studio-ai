import { NextRequest, NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import { join } from 'path';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';

const execAsync = promisify(exec);

export async function POST(req: NextRequest) {
  try {
    const { storyId, scenes } = await req.json();

    if (!scenes || scenes.length === 0) {
      return NextResponse.json({ success: false, error: 'No scenes to export' }, { status: 400 });
    }

    // Check if ffmpeg is available
    try {
      await execAsync('ffmpeg -version');
    } catch (err) {
      return NextResponse.json({ 
        success: false, 
        error: 'FFmpeg is not installed on the server. Please install it to enable video stitching.' 
      }, { status: 501 });
    }

    const outputDir = join(process.cwd(), 'public', 'exports');
    if (!existsSync(outputDir)) {
      await mkdir(outputDir, { recursive: true });
    }

    const fileName = `story_${storyId}_${Date.now()}.mp4`;
    const outputPath = join(outputDir, fileName);
    const listFilePath = join(outputDir, `list_${storyId}.txt`);

    // Create FFmpeg concat list
    // Note: This assumes local paths or accessible URLs. 
    // In a production app, you'd need to download external URLs first.
    const fileContent = scenes.map((s: any) => {
       // Convert URL to local path if possible, or use as is for ffmpeg if it supports it
       return `file '${s.url.replace(/^http:\/\/localhost:3000\//, 'public/')}'`;
    }).join('\n');

    await writeFile(listFilePath, fileContent);

    // Run FFmpeg concat
    // ffmpeg -f concat -safe 0 -i list.txt -c copy output.mp4
    const command = `ffmpeg -f concat -safe 0 -i "${listFilePath}" -c copy "${outputPath}"`;
    await execAsync(command);

    return NextResponse.json({ 
      success: true, 
      url: `/exports/${fileName}` 
    });

  } catch (error: any) {
    console.error('Export error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
