export type RewardLoggerEntry = {
  id: string;
  savedAt: number;
  totalElapsedMs: number;
  chargeMs: number;
  rewardMs: number;
  deadTimeMs: number;
};

const storageKey = 'psa.rewardLogger.history';

export function readRewardLoggerHistory(): RewardLoggerEntry[] {
  const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (!Array.isArray(data)) throw new Error('Invalid logger history');
  return data.filter((entry): entry is RewardLoggerEntry =>
    entry !== null && typeof entry === 'object' && typeof entry.id === 'string' &&
    entry.savedAt <= 8.64e15 &&
    [entry.savedAt, entry.totalElapsedMs, entry.chargeMs, entry.rewardMs, entry.deadTimeMs]
      .every(value => Number.isFinite(value) && value >= 0));
}

export function saveRewardLoggerEntry(entry: RewardLoggerEntry): RewardLoggerEntry[] {
  const history = readRewardLoggerHistory();
  if (history.some(saved => saved.id === entry.id)) return history;
  const updated = [entry, ...history];
  localStorage.setItem(storageKey, JSON.stringify(updated));
  return updated;
}
