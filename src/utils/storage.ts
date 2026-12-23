import type { PlayerProgress } from '../types';
import { createInitialProgress, refreshDailyState } from '../engine/adaptive';

const STORAGE_KEY = 'mateo_gran_aventura_progress_v1';

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') {
    return createInitialProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const base = createInitialProgress();
    const merged: PlayerProgress = {
      ...base,
      ...parsed,
      worlds: {
        ...base.worlds,
        ...(parsed.worlds ?? {}),
      },
      reviewQueue: Array.isArray(parsed.reviewQueue) ? parsed.reviewQueue : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      dailyMissions: Array.isArray(parsed.dailyMissions) ? parsed.dailyMissions : base.dailyMissions,
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : [],
      ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : [],
      equippedItems: parsed.equippedItems ?? {},
      dailyLog: Array.isArray(parsed.dailyLog) ? parsed.dailyLog : [],
    };
    return refreshDailyState(merged);
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetProgressStorage(): PlayerProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}

export function exportProgressJson(progress: PlayerProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function parseImportedProgress(raw: string): PlayerProgress | null {
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    if (!parsed || typeof parsed !== 'object' || !parsed.worlds) return null;
    const base = createInitialProgress();
    return refreshDailyState({
      ...base,
      ...parsed,
      worlds: {
        ...base.worlds,
        ...parsed.worlds,
      },
    });
  } catch {
    return null;
  }
}
