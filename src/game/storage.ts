import { SaveProgress } from './types';

const STORAGE_KEY = 'roper_arcade_save_v1';

const DEFAULT_SAVE: SaveProgress = {
  highestUnlockedLevel: 1,
  bestTimes: {},
  clearedLevels: [],
  muted: false,
};

export function loadProgress(): SaveProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_SAVE };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveProgress>;
    return {
      highestUnlockedLevel:
        typeof parsed.highestUnlockedLevel === 'number' && parsed.highestUnlockedLevel >= 1
          ? Math.floor(parsed.highestUnlockedLevel)
          : 1,
      bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
      clearedLevels: Array.isArray(parsed.clearedLevels) ? parsed.clearedLevels : [],
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function saveProgress(progress: SaveProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function recordLevelClear(
  progress: SaveProgress,
  levelId: number,
  clearTime: number,
  totalLevels: number
): { next: SaveProgress; isNewBest: boolean; bestTime: number } {
  const prevBest = progress.bestTimes[levelId];
  const isNewBest = prevBest === undefined || clearTime < prevBest;
  const bestTime = isNewBest ? clearTime : prevBest;

  const clearedSet = new Set(progress.clearedLevels);
  clearedSet.add(levelId);

  const next: SaveProgress = {
    ...progress,
    highestUnlockedLevel: Math.min(totalLevels, Math.max(progress.highestUnlockedLevel, levelId + 1)),
    bestTimes: {
      ...progress.bestTimes,
      [levelId]: bestTime,
    },
    clearedLevels: Array.from(clearedSet).sort((a, b) => a - b),
  };

  saveProgress(next);
  return { next, isNewBest, bestTime };
}
