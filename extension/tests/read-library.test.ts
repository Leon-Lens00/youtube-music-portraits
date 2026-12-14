import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  openYouTubeMusicPlaylist,
  playYouTubeMusicQueueItem,
  readYouTubeMusicQueue,
} from '../src/youtube-music/read-library.js';

class FakeElement {
  innerText: string;
  src?: string;
  clicks = 0;
  children = new Map<string, FakeElement | null>();

  constructor(innerText = '', src?: string) {
    this.innerText = innerText;
    this.src = src;
  }

  querySelector(selector: string): FakeElement | null {
    if (selector.includes('a, button')) return this.children.get('target') ?? this;
    if (selector === 'img') return this.children.get('img') ?? null;
    if (selector.includes('#title')) return this.children.get('#title') ?? null;
    if (selector.includes('.song-title')) return this.children.get('.song-title') ?? null;
    if (selector.includes('.byline')) return this.children.get('.byline') ?? null;
    if (selector.includes('.duration')) return this.children.get('.duration') ?? null;
    return this.children.get(selector) ?? null;
  }

  click(): void {
    this.clicks += 1;
  }
}

describe('read-library DOM helpers', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps queue source indexes so rendered rows can play the real YouTube Music item', () => {
    const row = new FakeElement();
    row.children.set('.song-title', new FakeElement('Nightcore Song'));
    row.children.set('.byline', new FakeElement('Aria'));
    row.children.set('.duration', new FakeElement('3:18'));
    row.children.set('img', new FakeElement('', 'https://images.example/a.png'));

    vi.stubGlobal('document', {
      querySelectorAll: vi.fn((selector: string) => selector === 'ytmusic-player-queue-item' ? [row] : []),
    });

    expect(readYouTubeMusicQueue()).toEqual([{
      title: 'Nightcore Song',
      artist: 'Aria',
      duration: '3:18',
      artworkUrl: 'https://images.example/a.png',
      sourceIndex: 0,
    }]);
    expect(playYouTubeMusicQueueItem(0)).toBe(true);
    expect(row.clicks).toBe(1);
  });

  it('opens a playlist by matching the visible playlist title', () => {
    const playlist = new FakeElement();
    playlist.children.set('#title', new FakeElement('mixy nym'));

    vi.stubGlobal('document', {
      querySelectorAll: vi.fn((selector: string) => selector.includes('ytmusic-guide-entry-renderer') ? [playlist] : []),
    });

    expect(openYouTubeMusicPlaylist('mixy nym')).toBe(true);
    expect(playlist.clicks).toBe(1);
  });
});
