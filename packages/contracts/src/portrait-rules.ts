import { normalizePortraitKey, resolvePortrait } from './portrait-resolver.js';
import type {
  PortraitAssignment,
  PortraitRule,
  TrackSnapshot,
} from './schemas.js';

export interface ResolvedPortrait {
  portrait: PortraitAssignment;
  source: 'assignment' | 'rule' | 'fallback';
  ruleId?: string;
}

const fieldValues = (track: TrackSnapshot, field: PortraitRule['field']): string[] => {
  switch (field) {
    case 'title': return [track.title];
    case 'artist': return [track.artist];
    case 'album': return track.album ? [track.album] : [];
    case 'genre': return track.genres;
    case 'any': return [track.title, track.artist, track.album ?? '', ...track.genres];
  }
};

const matchesRule = (track: TrackSnapshot, rule: PortraitRule): boolean => {
  if (!rule.enabled) return false;
  const expected = normalizePortraitKey(rule.value);

  return fieldValues(track, rule.field).some((rawValue) => {
    const value = normalizePortraitKey(rawValue);
    switch (rule.operator) {
      case 'contains': return value.includes(expected);
      case 'equals': return value === expected;
      case 'startsWith': return value.startsWith(expected);
    }
  });
};

export const resolvePortraitWithRules = (
  track: TrackSnapshot,
  assignments: PortraitAssignment[],
  rules: PortraitRule[],
): ResolvedPortrait | undefined => {
  const explicit = resolvePortrait(
    track,
    assignments.filter((assignment) => assignment.scope !== 'fallback'),
  );
  if (explicit) return { portrait: explicit, source: 'assignment' };

  const matchingRule = rules.find((rule) => matchesRule(track, rule));
  if (matchingRule) {
    return {
      portrait: matchingRule.portrait,
      source: 'rule',
      ruleId: matchingRule.id,
    };
  }

  const fallback = assignments.find((assignment) => assignment.scope === 'fallback');
  return fallback ? { portrait: fallback, source: 'fallback' } : undefined;
};

export const upsertRule = (rules: PortraitRule[], rule: PortraitRule): PortraitRule[] => [
  ...rules.filter((candidate) => candidate.id !== rule.id),
  rule,
];

export const removeRule = (rules: PortraitRule[], id: string): PortraitRule[] =>
  rules.filter((rule) => rule.id !== id);

export const moveRule = (
  rules: PortraitRule[],
  id: string,
  direction: 'up' | 'down',
): PortraitRule[] => {
  const currentIndex = rules.findIndex((rule) => rule.id === id);
  if (currentIndex < 0) return rules;
  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= rules.length) return rules;

  const reordered = [...rules];
  const current = reordered[currentIndex];
  const target = reordered[targetIndex];
  if (!current || !target) return rules;
  reordered[currentIndex] = target;
  reordered[targetIndex] = current;
  return reordered;
};
