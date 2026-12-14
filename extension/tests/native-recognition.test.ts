import { afterEach, describe, expect, it, vi } from 'vitest';
import { NativePresenceBridge } from '../src/native-bridge.js';

const clip = {
  mimeType: 'audio/webm;codecs=opus' as const,
  durationMs: 12_000,
  byteLength: 3,
  dataBase64: 'YWJj',
};

const listenerSet = <T extends (...args: never[]) => void>() => {
  const listeners = new Set<T>();
  return {
    addListener: (listener: T) => listeners.add(listener),
    removeListener: (listener: T) => listeners.delete(listener),
    emit: (...args: Parameters<T>) => listeners.forEach((listener) => listener(...args)),
  };
};

describe('native recognition correlation', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('correlates out-of-order recognition responses without blocking presence publishes', async () => {
    const onMessage = listenerSet<(message: unknown) => void>();
    const onDisconnect = listenerSet<() => void>();
    const postMessage = vi.fn();
    vi.stubGlobal('chrome', {
      runtime: {
        connectNative: vi.fn(() => ({ onMessage, onDisconnect, postMessage })),
      },
    });
    const bridge = new NativePresenceBridge();
    const first = bridge.recognize(clip, { requestId: 'first', timeoutMs: 5_000 });
    const second = bridge.recognize(clip, { requestId: 'second', timeoutMs: 5_000 });

    expect(bridge.publish({ type: 'presence.clear' })).toBe('connecting');
    expect(postMessage).toHaveBeenCalledTimes(3);
    onMessage.emit({ type: 'recognition.response', requestId: 'second', status: 'no_match' });
    onMessage.emit({ type: 'recognition.response', requestId: 'first', status: 'match', match: {
      provider: 'audd', artist: 'Artist', title: 'Title',
    } });

    await expect(second).resolves.toMatchObject({ requestId: 'second', status: 'no_match' });
    await expect(first).resolves.toMatchObject({ requestId: 'first', status: 'match' });
  });

  it('returns a precise timeout response and removes pending correlation', async () => {
    vi.useFakeTimers();
    const onMessage = listenerSet<(message: unknown) => void>();
    const onDisconnect = listenerSet<() => void>();
    vi.stubGlobal('chrome', {
      runtime: {
        connectNative: vi.fn(() => ({ onMessage, onDisconnect, postMessage: vi.fn() })),
      },
    });
    const bridge = new NativePresenceBridge();
    const pending = bridge.recognize(clip, { requestId: 'slow', timeoutMs: 100 });

    await vi.advanceTimersByTimeAsync(100);
    await expect(pending).resolves.toMatchObject({
      requestId: 'slow',
      status: 'error',
      code: 'timeout',
    });
  });
});
