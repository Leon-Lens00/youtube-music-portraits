import { describe, expect, it } from 'vitest';
import { PresenceTabLifecycle } from '../src/presence/tab-lifecycle.js';

describe('PresenceTabLifecycle', () => {
  it('clears presence when the tab that published music is closed', () => {
    const lifecycle = new PresenceTabLifecycle();
    lifecycle.markPublished(10);

    expect(lifecycle.shouldClearForRemovedTab(10)).toBe(true);
    expect(lifecycle.activeTabId).toBeUndefined();
  });

  it('does not clear presence when an unrelated tab is closed', () => {
    const lifecycle = new PresenceTabLifecycle();
    lifecycle.markPublished(10);

    expect(lifecycle.shouldClearForRemovedTab(99)).toBe(false);
    expect(lifecycle.activeTabId).toBe(10);
  });

  it('clears presence when the active tab navigates away from YouTube Music', () => {
    const lifecycle = new PresenceTabLifecycle();
    lifecycle.markPublished(10);

    expect(lifecycle.shouldClearForNavigation(
      10,
      'https://discord.com/developers/applications/1/rich-presence/assets',
    )).toBe(true);
    expect(lifecycle.activeTabId).toBeUndefined();
  });

  it('keeps presence when the active tab stays on YouTube Music', () => {
    const lifecycle = new PresenceTabLifecycle();
    lifecycle.markPublished(10);

    expect(lifecycle.shouldClearForNavigation(
      10,
      'https://music.youtube.com/watch?v=abc123',
    )).toBe(false);
    expect(lifecycle.activeTabId).toBe(10);
  });

  it('falls back to another live YouTube Music tab when the active tab closes', () => {
    const lifecycle = new PresenceTabLifecycle();
    lifecycle.markPublished(10, 1_000);
    lifecycle.markPublished(20, 2_000);
    lifecycle.markHeartbeat(10, 3_000);

    expect(lifecycle.markStopped(20)).toEqual({ type: 'fallback', tabId: 10 });
    expect(lifecycle.activeTabId).toBe(10);
  });

  it('clears presence when the active tab stops reporting heartbeats', () => {
    const lifecycle = new PresenceTabLifecycle({ staleAfterMs: 30_000 });
    lifecycle.markPublished(10, 1_000);

    expect(lifecycle.sweepExpired(31_001)).toEqual({ type: 'clear' });
    expect(lifecycle.activeTabId).toBeUndefined();
  });

  it('does not clear the active tab when only an inactive tab gets stale', () => {
    const lifecycle = new PresenceTabLifecycle({ staleAfterMs: 30_000 });
    lifecycle.markPublished(10, 1_000);
    lifecycle.markPublished(20, 20_000);

    expect(lifecycle.sweepExpired(31_001)).toEqual({ type: 'none' });
    expect(lifecycle.activeTabId).toBe(20);
  });

  it('only allows the active tab heartbeat to republish presence', () => {
    const lifecycle = new PresenceTabLifecycle();
    lifecycle.markPublished(10);
    lifecycle.markPublished(20);

    expect(lifecycle.shouldPublishHeartbeat(10)).toBe(false);
    expect(lifecycle.shouldPublishHeartbeat(20)).toBe(true);
  });
});
