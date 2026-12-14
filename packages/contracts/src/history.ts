import type { HistoryEntry } from './schemas.js';

const MAX_HISTORY_ENTRIES = 200;

export const appendHistoryEntry = (
  history: HistoryEntry[],
  entry: HistoryEntry,
): HistoryEntry[] => {
  if (history.some((candidate) => candidate.id === entry.id)) return history;
  return [entry, ...history].slice(0, MAX_HISTORY_ENTRIES);
};
