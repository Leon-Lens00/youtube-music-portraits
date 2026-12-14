import { describe, expect, it } from 'vitest';
import { resolvePortraitWithRules } from '../src/portrait-rules.js';

const track = {
  id: 'video-1',
  title: 'Midnight City (Live)',
  artist: 'M83',
  album: 'Hurry Up, We’re Dreaming',
  genres: ['Synthpop'],
  sourceUrl: 'https://music.youtube.com/watch?v=video-1',
};

const rule = {
  id: 'rule-1',
  name: 'Canciones live',
  field: 'title' as const,
  operator: 'contains' as const,
  value: 'live',
  enabled: true,
  portrait: {
    scope: 'fallback' as const,
    key: 'rule:live',
    imageUrl: 'live.png',
  },
};

describe('resolvePortraitWithRules', () => {
  it('prefers an explicit assignment over an automatic rule', () => {
    const result = resolvePortraitWithRules(track, [
      { scope: 'artist', key: 'M83', imageUrl: 'artist.png' },
    ], [rule]);

    expect(result).toMatchObject({ source: 'assignment', portrait: { imageUrl: 'artist.png' } });
  });

  it('uses a matching rule when no explicit assignment exists', () => {
    const result = resolvePortraitWithRules(track, [], [rule]);

    expect(result).toMatchObject({ source: 'rule', ruleId: 'rule-1', portrait: { imageUrl: 'live.png' } });
  });

  it('uses fallback only after automatic rules', () => {
    const result = resolvePortraitWithRules(track, [
      { scope: 'fallback', key: 'default', imageUrl: 'default.png' },
    ], [rule]);

    expect(result).toMatchObject({ source: 'rule', portrait: { imageUrl: 'live.png' } });
  });

  it('ignores disabled rules and matches case-insensitively', () => {
    const result = resolvePortraitWithRules(track, [], [
      { ...rule, enabled: false },
      { ...rule, id: 'rule-2', field: 'artist', operator: 'equals', value: 'm83' },
    ]);

    expect(result).toMatchObject({ source: 'rule', ruleId: 'rule-2' });
  });

  it('moves rules without crossing list boundaries', async () => {
    const { moveRule } = await import('../src/portrait-rules.js');
    const rules = [rule, { ...rule, id: 'rule-2' }, { ...rule, id: 'rule-3' }];

    expect(moveRule(rules, 'rule-2', 'up').map(({ id }) => id))
      .toEqual(['rule-2', 'rule-1', 'rule-3']);
    expect(moveRule(rules, 'rule-1', 'up')).toEqual(rules);
    expect(moveRule(rules, 'rule-3', 'down')).toEqual(rules);
  });
});
