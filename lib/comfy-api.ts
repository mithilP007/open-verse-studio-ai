export interface ComfyPrompt {
  workflow: Record<string, any>;
  prompt: Record<string, any>;
}

export class ComfyAPI {
  private host: string;
  private port: number;

  constructor(host = '127.0.0.1', port = 8188) {
    this.host = host;
    this.port = port;
  }

  private get baseUrl() {
    return `http://${this.host}:${this.port}`;
  }

  async getQueue(): Promise<{ queue_running: any[]; queue_pending: any[] }> {
    const res = await fetch(`${this.baseUrl}/queue`);
    if (!res.ok) throw new Error('Failed to fetch queue');
    return res.json();
  }

  async getHistory(): Promise<Record<string, any>> {
    const res = await fetch(`${this.baseUrl}/history`);
    if (!res.ok) throw new Error('Failed to fetch history');
    return res.json();
  }

  async interrupt(): Promise<void> {
    const res = await fetch(`${this.baseUrl}/interrupt`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to interrupt');
  }

  async uploadImage(file: File, overwrite = false): Promise<{ name: string; subfolder: string; type: string }> {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('type', 'input');
    formData.append('overwrite', overwrite.toString());

    const res = await fetch(`${this.baseUrl}/upload/image`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) throw new Error('Upload failed');
    return res.json();
  }

  async enqueue(prompt: ComfyPrompt): Promise<{ prompt_id: string; number: number; node_errors: any }> {
    const res = await fetch(`${this.baseUrl}/prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prompt),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Enqueue failed: ${err}`);
    }

    return res.json();
  }

  getWsUrl(clientId: string): string {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${this.host}:${this.port}/ws?clientId=${clientId}`;
  }
}

export const comfyApi = new ComfyAPI();
