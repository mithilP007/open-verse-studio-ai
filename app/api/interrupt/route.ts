import { NextResponse } from 'next/server';
import { comfyApi } from '@/lib/comfy-api';

export async function POST() {
  try {
    await comfyApi.interrupt();
    return NextResponse.json({ success: true, message: 'Interrupted' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
