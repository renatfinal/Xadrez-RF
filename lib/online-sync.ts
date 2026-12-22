// Robust Online Synchronization utility using BroadcastChannel & localStorage

const CHANNEL_NAME = 'chess_live_sync_channel';

class OnlineSyncManager {
  private channel: BroadcastChannel | null = null;
  private listeners: Map<string, ((data: unknown) => void)[]> = new Map();

  constructor() {
    if (typeof window !== 'undefined' && window.BroadcastChannel) {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = (event) => {
        const { type, payload } = event.data;
        const handlers = this.listeners.get(type);
        if (handlers) {
          handlers.forEach(h => h(payload));
        }
      };
    }
  }

  public publish(type: string, payload: unknown) {
    if (this.channel) {
      this.channel.postMessage({ type, payload });
    }
    // Also trigger storage event for cross-tab fallback
    try {
      localStorage.setItem(`chess_sync_${type}`, JSON.stringify({ payload, t: Date.now() }));
    } catch {
      // ignore
    }
  }

  public subscribe(type: string, handler: (payload: unknown) => void) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, []);
    }
    this.listeners.get(type)!.push(handler);

    return () => {
      const handlers = this.listeners.get(type);
      if (handlers) {
        this.listeners.set(type, handlers.filter(h => h !== handler));
      }
    };
  }
}

export const onlineSync = new OnlineSyncManager();
