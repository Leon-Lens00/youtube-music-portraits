import { describe, expect, it } from 'vitest';
import { storageHealth } from '../src/health/storage-health.js';

describe('storageHealth', () => {
  it('warns before reaching the Chrome local storage quota', () => {
    expect(storageHealth(8_500_000)).toMatchObject({ level: 'warning' });
    expect(storageHealth(9_600_000)).toMatchObject({ level: 'danger' });
  });

  it('reports healthy usage below 75 percent', () => {
    expect(storageHealth(2_000_000)).toMatchObject({ level: 'healthy' });
  });
});
