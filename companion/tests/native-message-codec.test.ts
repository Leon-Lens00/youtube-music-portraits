import { describe, expect, it } from 'vitest';
import { decodeNativeMessage, encodeNativeMessage } from '../src/native-message-codec.js';

describe('native messaging codec', () => {
  it('round-trips a JSON payload with the Chromium length prefix', () => {
    const message = {
      type: 'presence.clear',
    };

    const encoded = encodeNativeMessage(message);

    expect(encoded.readUInt32LE(0)).toBe(encoded.length - 4);
    expect(decodeNativeMessage(encoded)).toEqual(message);
  });

  it('rejects incomplete frames', () => {
    const incomplete = Buffer.from([10, 0, 0, 0, 123]);

    expect(() => decodeNativeMessage(incomplete)).toThrow('Incomplete native message');
  });
});

