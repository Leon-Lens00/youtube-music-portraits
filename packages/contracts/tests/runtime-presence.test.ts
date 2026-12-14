import { describe, expect, it } from 'vitest';
import { RuntimePresenceSchema } from '../src/schemas.js';

describe('RuntimePresenceSchema', () => {
  it('accepts an optional ambient label', () => {
    expect(RuntimePresenceSchema.parse({ ambient: 'Rain + Thunder' })).toEqual({
      ambient: 'Rain + Thunder',
    });
  });
});
