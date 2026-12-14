export const isYouTubeMusicUrl = (url: string | undefined): boolean => {
  if (!url) return false;
  try {
    return new URL(url).origin === 'https://music.youtube.com';
  } catch {
    return false;
  }
};

export type PresenceLifecycleAction =
  | { type: 'none' }
  | { type: 'clear' }
  | { type: 'fallback'; tabId: number };

interface PresenceTabLifecycleOptions {
  staleAfterMs?: number;
}

interface PresenceTabEntry {
  lastSeenAt: number;
}

export class PresenceTabLifecycle {
  private readonly staleAfterMs: number;
  private readonly tabs = new Map<number, PresenceTabEntry>();

  activeTabId: number | undefined;

  constructor(options: PresenceTabLifecycleOptions = {}) {
    this.staleAfterMs = options.staleAfterMs ?? 45_000;
  }

  markPublished(tabId: number | undefined, now = Date.now()): void {
    if (tabId === undefined) return;
    this.tabs.set(tabId, { lastSeenAt: now });
    this.activeTabId = tabId;
  }

  markCleared(tabId?: number): void {
    if (tabId === undefined) {
      this.tabs.clear();
      this.activeTabId = undefined;
      return;
    }
    this.tabs.delete(tabId);
    if (this.activeTabId === tabId) this.activeTabId = undefined;
  }

  markHeartbeat(tabId: number | undefined, now = Date.now()): void {
    if (tabId === undefined) return;
    if (!this.tabs.has(tabId)) return;
    this.tabs.set(tabId, { lastSeenAt: now });
  }

  shouldPublishHeartbeat(tabId: number | undefined): boolean {
    return tabId !== undefined && this.activeTabId === tabId;
  }

  shouldClearForRemovedTab(tabId: number): boolean {
    return this.markStopped(tabId).type === 'clear';
  }

  shouldClearForNavigation(tabId: number, url: string | undefined): boolean {
    if (isYouTubeMusicUrl(url)) return false;
    return this.markStopped(tabId).type === 'clear';
  }

  markStopped(tabId: number): PresenceLifecycleAction {
    const wasActive = this.activeTabId === tabId;
    this.tabs.delete(tabId);
    if (!wasActive) return { type: 'none' };

    return this.activateFallback();
  }

  sweepExpired(now = Date.now()): PresenceLifecycleAction {
    const activeBeforeSweep = this.activeTabId;
    for (const [tabId, entry] of this.tabs) {
      if (now - entry.lastSeenAt > this.staleAfterMs) {
        this.tabs.delete(tabId);
      }
    }

    if (activeBeforeSweep !== undefined && !this.tabs.has(activeBeforeSweep)) {
      return this.activateFallback();
    }

    return { type: 'none' };
  }

  private activateFallback(): PresenceLifecycleAction {
    const fallback = [...this.tabs.entries()]
      .sort(([, left], [, right]) => right.lastSeenAt - left.lastSeenAt)[0];

    if (!fallback) {
      this.activeTabId = undefined;
      return { type: 'clear' };
    }

    this.activeTabId = fallback[0];
    return { type: 'fallback', tabId: fallback[0] };
  }
}
