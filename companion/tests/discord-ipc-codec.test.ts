import { describe, expect, it } from 'vitest';
import { decodeDiscordIpcFrames, encodeDiscordIpcFrame } from '../src/discord-ipc-client.js';

describe('Discord IPC frame codec', () => {
  it('decodes multiple frames delivered in one socket chunk', () => {
    const ready = encodeDiscordIpcFrame(1, { evt: 'READY', data: { user: { id: '1' } } });
    const response = encodeDiscordIpcFrame(1, { nonce: 'abc', data: null });

    const decoded = decodeDiscordIpcFrames(Buffer.concat([ready, response]));

    expect(decoded.frames).toHaveLength(2);
    expect(decoded.frames[0]?.payload).toMatchObject({ evt: 'READY' });
    expect(decoded.frames[1]?.payload).toMatchObject({ nonce: 'abc' });
    expect(decoded.remainder).toHaveLength(0);
  });

  it('keeps an incomplete frame until the next socket chunk', () => {
    const frame = encodeDiscordIpcFrame(1, { evt: 'READY' });
    const first = decodeDiscordIpcFrames(frame.subarray(0, 11));
    expect(first.frames).toHaveLength(0);

    const second = decodeDiscordIpcFrames(Buffer.concat([
      first.remainder,
      frame.subarray(11),
    ]));
    expect(second.frames).toHaveLength(1);
    expect(second.remainder).toHaveLength(0);
  });
});
