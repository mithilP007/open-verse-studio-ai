'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useStudioStore } from '@/lib/store';
import { comfyApi } from '@/lib/comfy-api';

interface WsMessage {
  type: string;
  data?: any;
  sid?: string;
}

export function useComfySocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reconnectCountRef = useRef(0);
  const onMessageRef = useRef<(msg: WsMessage) => void>(() => {});
  
  const { globalSettings } = useStudioStore();

  const setMessageHandler = useCallback((handler: (msg: WsMessage) => void) => {
    onMessageRef.current = handler;
  }, []);

  useEffect(() => {
    const clientId = `openverse_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const wsUrl = comfyApi.getWsUrl(clientId);
    
    const connect = () => {
      // Don't reconnect if already connecting/open
      if (wsRef.current?.readyState === WebSocket.CONNECTING || 
          wsRef.current?.readyState === WebSocket.OPEN) {
        return;
      }
      
      // Close existing if in bad state
      if (wsRef.current) {
        try { wsRef.current.close(); } catch {}
      }
      
      console.log(`[ComfyWS] Connecting to ${wsUrl}...`);
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[ComfyWS] Connected');
        reconnectCountRef.current = 0;
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
          reconnectTimeoutRef.current = null;
        }
      };

      ws.onmessage = (event) => {
        if (event.data instanceof Blob) {
          const reader = new FileReader();
          reader.onload = () => {
            const base64 = reader.result as string;
            onMessageRef.current({ type: 'binary', data: base64 });
          };
          reader.onerror = (err) => {
            console.warn('[ComfyWS] Blob read error:', err);
          };
          reader.readAsDataURL(event.data);
          return;
        }

        try {
          const msg = JSON.parse(event.data);
          onMessageRef.current(msg);
        } catch (e) {
          console.warn('[ComfyWS] Non-JSON message:', event.data);
        }
      };

      ws.onclose = (event) => {
        console.log(`[ComfyWS] Closed (code: ${event.code}, clean: ${event.wasClean})`);
        // Only reconnect if not intentionally closed
        if (!event.wasClean) {
          const delay = Math.min(3000 * (reconnectCountRef.current + 1), 30000);
          reconnectCountRef.current++;
          console.log(`[ComfyWS] Reconnecting in ${delay}ms (attempt ${reconnectCountRef.current})`);
          reconnectTimeoutRef.current = setTimeout(connect, delay);
        }
      };

      ws.onerror = () => {
        // ComfyUI being offline is expected — don't use console.error
        // which triggers the Next.js error overlay. Use warn instead.
        console.warn('[ComfyWS] ComfyUI connection unavailable — will retry');
        // Don't throw - onclose will fire next and handle reconnect
      };
    };

    connect();

    return () => {
      console.log('[ComfyWS] Cleaning up...');
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
      if (wsRef.current) {
        // Mark as intentionally closing to prevent reconnect
        const ws = wsRef.current;
        wsRef.current = null;
        try { ws.close(1000, 'Component unmounting'); } catch {}
      }
    };
  }, [globalSettings.comfyHost, globalSettings.comfyPort]);

  const send = useCallback((data: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
    } else {
      console.warn('[ComfyWS] Cannot send - not connected');
    }
  }, []);

  return { setMessageHandler, send, ws: wsRef };
}
