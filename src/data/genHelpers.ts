import type { DifficultyLevel, Exercise, WorldId } from '../types';

export function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = (seed + 1) * 2654435761;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function uniqueNumericOptions(correct: number, deltas: number[], seed: number, min = 0): string[] {
  const set = new Set<number>([correct]);
  for (const d of deltas) {
    if (set.size >= 4) break;
    const candidate = correct + d;
    if (candidate >= min && candidate !== correct) set.add(candidate);
  }
  let bump = 1;
  while (set.size < 4) {
    if (correct + bump >= min) set.add(correct + bump);
    if (set.size < 4 && correct - bump >= min) set.add(correct - bump);
    bump++;
  }
  return seededShuffle(Array.from(set).map(String), seed);
}

export function makeUniqueTextOptions(correct: string, distractors: string[], seed: number): string[] {
  const set = new Set<string>([correct]);
  for (const d of distractors) {
    if (set.size >= 4) break;
    if (d && d !== correct) set.add(d);
  }
  return seededShuffle(Array.from(set), seed);
}

export function makeId(world: WorldId, level: DifficultyLevel, index: number): string {
  return `${world}-L${level}-${String(index).padStart(3, '0')}`;
}
