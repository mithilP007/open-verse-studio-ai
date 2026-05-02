import { NextResponse } from 'next/server';
import { comfyApi } from '@/lib/comfy-api';

export async function GET() {
  try {
    const queue = await comfyApi.getQueue();
    return NextResponse.json({
      success: true,
      running: queue.queue_running.length,
      pending: queue.queue_pending.length,
      total: queue.queue_running.length + queue.queue_pending.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'ComfyUI is offline', running: 0, pending: 0, total: 0 },
      { status: 200 }
    );
  }
}
