import { describe, expect, it } from 'vitest';
import { shouldSerializeNativeCommand } from '../src/native-dispatch-policy.js';

describe('native command dispatch policy', () => {
  it('keeps presence ordered while recognition runs independently', () => {
    expect(shouldSerializeNativeCommand({ type: 'presence.clear' })).toBe(true);
    expect(shouldSerializeNativeCommand({ type: 'recognition.request' })).toBe(false);
    expect(shouldSerializeNativeCommand({ type: 'system.ping' })).toBe(false);
  });
});
