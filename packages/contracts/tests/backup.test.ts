import { describe, expect, it } from 'vitest';
import { AppBackupSchema, PortraitAssignmentSchema } from '../src/schemas.js';

describe('AppBackupSchema', () => {
  it('accepts a versioned backup', () => {
    const backup = AppBackupSchema.parse({
      version: 1,
      exportedAt: '2026-06-14T20:00:00.000Z',
      assignments: [],
      rules: [],
      history: [],
    });

    expect(backup.version).toBe(1);
  });

  it('rejects unsupported backup versions', () => {
    expect(() => AppBackupSchema.parse({
      version: 2,
      exportedAt: '2026-06-14T20:00:00.000Z',
      assignments: [],
      rules: [],
      history: [],
    })).toThrow();
  });

  it('accepts rich presence metadata and portrait theme preferences', () => {
    const assignment = PortraitAssignmentSchema.parse({
      scope: 'track',
      key: 'abc123',
      imageUrl: 'https://images.example/portrait.png',
      richPresence: {
        title: 'Custom Nightcore Title',
        artist: 'Custom Artist',
        status: 'Modo DJ',
        showTitle: true,
        showArtist: false,
        showAlbum: true,
        showTime: false,
        showStatus: true,
      },
      theme: {
        mode: 'manual',
        color: '#ff4f8b',
      },
    });

    expect(assignment.richPresence?.title).toBe('Custom Nightcore Title');
    expect(assignment.richPresence?.showArtist).toBe(false);
    expect(assignment.theme?.color).toBe('#ff4f8b');
  });
});
