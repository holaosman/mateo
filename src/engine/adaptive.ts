import type {
  DailyMission,
  DifficultyLevel,
  Exercise,
  HistoryEntry,
  PlayerProgress,
  WorldId,
  WorldProgress,
} from '../types';
import { WORLD_IDS, WORLD_MAP } from '../constants/worlds';

export const XP_PER_EXPLORER_LEVEL = 120;

export function getTodayKey(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyWorldProgress(): WorldProgress {
  return {
    level: 1,
    xp: 0,
    attempted: 0,
    correct: 0,
    streak: 0,
    bestStreak: 0,
    recentResults: [],
    seenExerciseIds: [],
    weakSkills: {},
    lastPlayedAt: null,
  };
}

export function generateDailyMissions(dateKey: string): DailyMission[] {
  // Simple deterministic hash from date string
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const worldA = WORLD_IDS[hash % WORLD_IDS.length];
  const worldB = WORLD_IDS[(hash + 3) % WORLD_IDS.length];

  return [
    {
      id: `m-${dateKey}-world`,
      date: dateKey,
      title: `Explora ${WORLD_MAP[worldA].shortName}`,
      description: `Responde 3 retos en ${WORLD_MAP[worldA].placeName}.`,
      kind: 'world_attempts',
      worldId: worldA,
      target: 3,
      progress: 0,
      rewardCoins: 20,
      rewardStars: 15,
      claimed: false,
    },
    {
      id: `m-${dateKey}-correct`,
      date: dateKey,
      title: 'Racha de Sabiduría',
      description: `Acierta 5 ejercicios en cualquier mundo (¡incluso ${WORLD_MAP[worldB].shortName}!).`,
      kind: 'total_correct',
      target: 5,
      progress: 0,
      rewardCoins: 25,
      rewardStars: 20,
      claimed: false,
    },
    {
      id: `m-${dateKey}-stars`,
      date: dateKey,
      title: 'Cazador de Estrellas',
      description: 'Reúne 40 estrellas de conocimiento hoy.',
      kind: 'stars_earned',
      target: 40,
      progress: 0,
      rewardCoins: 30,
      rewardStars: 25,
      claimed: false,
    },
  ];
}

export function createInitialProgress(today = getTodayKey()): PlayerProgress {
  const worlds = WORLD_IDS.reduce((acc, wId) => {
    acc[wId] = createEmptyWorldProgress();
    return acc;
  }, {} as Record<WorldId, WorldProgress>);

  return {
    version: 1,
    playerName: 'Mateo',
    age: 7,
    country: 'Colombia',
    stars: 0,
    coins: 20,
    xp: 0,
    explorerLevel: 1,
    streakDays: 0,
    bestStreakDays: 0,
    lastActiveDate: null,
    diagnosticCompleted: false,
    diagnosticCompletedAt: null,
    diagnosticSummary: {},
    muted: false,
    totalMinutesEstimate: 0,
    worlds,
    reviewQueue: [],
    history: [],
    missionsDate: today,
    dailyMissions: generateDailyMissions(today),
    unlockedBadges: [],
    ownedItems: [],
    equippedItems: {},
    dailyLog: [],
  };
}

export function refreshDailyState(progress: PlayerProgress, today = getTodayKey()): PlayerProgress {
  if (progress.missionsDate === today && progress.dailyMissions.length > 0) {
    return progress;
  }
  return {
    ...progress,
    missionsDate: today,
    dailyMissions: generateDailyMissions(today),
  };
}

function updateStreakDays(progress: PlayerProgress, today: string): { streakDays: number; bestStreakDays: number } {
  if (progress.lastActiveDate === today) {
    return { streakDays: Math.max(1, progress.streakDays), bestStreakDays: Math.max(1, progress.bestStreakDays) };
  }
  if (!progress.lastActiveDate) {
    return { streakDays: 1, bestStreakDays: Math.max(1, progress.bestStreakDays) };
  }
  const prev = new Date(`${progress.lastActiveDate}T00:00:00`);
  const curr = new Date(`${today}T00:00:00`);
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  const next = diffDays === 1 ? progress.streakDays + 1 : 1;
  return { streakDays: next, bestStreakDays: Math.max(progress.bestStreakDays, next) };
}

/**
 * Pure adaptive difficulty computation:
 * - Promotes level (+1, max 5) after 3 consecutive correct answers or >= 75% accuracy in last 4 attempts
 * - Gently lowers level (-1, min 1) after 2 consecutive wrong answers
 */
export function computeAdaptiveLevel(
  currentLevel: DifficultyLevel,
  streak: number,
  recentResults: boolean[]
): DifficultyLevel {
  const last4 = recentResults.slice(-4);
  const last2 = recentResults.slice(-2);

  if (streak >= 3 && currentLevel < 5) {
    return (currentLevel + 1) as DifficultyLevel;
  }
  if (last4.length === 4) {
    const correctCount = last4.filter(Boolean).length;
    if (correctCount >= 3 && currentLevel < 5 && last4[last4.length - 1] === true) {
      return (currentLevel + 1) as DifficultyLevel;
    }
  }
  if (last2.length === 2 && !last2[0] && !last2[1] && currentLevel > 1) {
    return (currentLevel - 1) as DifficultyLevel;
  }
  return currentLevel;
}

export interface AnswerOutcome {
  progress: PlayerProgress;
  starsGained: number;
  coinsGained: number;
  xpGained: number;
  levelBefore: DifficultyLevel;
  levelAfter: DifficultyLevel;
  newlyUnlockedBadges: string[];
  masteredFromReview: boolean;
}

export function applyExerciseAnswer(
  input: PlayerProgress,
  params: {
    exercise: Exercise;
    correct: boolean;
    userAnswer: string;
    usedHint: boolean;
    mode: 'adventure' | 'diagnostic' | 'review';
    now?: Date;
  }
): AnswerOutcome {
  const now = params.now ?? new Date();
  const iso = now.toISOString();
  const today = getTodayKey(now);
  const refreshed = refreshDailyState(input, today);

  const { exercise, correct, userAnswer, usedHint, mode } = params;
  const wPrev = refreshed.worlds[exercise.worldId] ?? createEmptyWorldProgress();
  const levelBefore = wPrev.level;

  const starsGained = correct ? (usedHint ? 8 : 10 + (exercise.difficulty - 1) * 2) : 2;
  const coinsGained = correct ? (usedHint ? 4 : 6 + exercise.difficulty) : 1;
  const xpGained = correct ? (usedHint ? 12 : 18 + exercise.difficulty * 2) : 5;

  const newStreak = correct ? wPrev.streak + 1 : 0;
  const newRecent = [...wPrev.recentResults, correct].slice(-6);
  const nextLevel =
    mode === 'diagnostic'
      ? levelBefore
      : computeAdaptiveLevel(levelBefore, newStreak, newRecent);

  const seenSet = new Set(wPrev.seenExerciseIds);
  seenSet.add(exercise.id);

  const weakSkills = { ...wPrev.weakSkills };
  if (correct) {
    if (weakSkills[exercise.skillTag] && weakSkills[exercise.skillTag] > 0) {
      weakSkills[exercise.skillTag] -= 1;
      if (weakSkills[exercise.skillTag] <= 0) delete weakSkills[exercise.skillTag];
    }
  } else {
    weakSkills[exercise.skillTag] = (weakSkills[exercise.skillTag] ?? 0) + 1;
  }

  const nextWorld: WorldProgress = {
    ...wPrev,
    level: nextLevel,
    xp: wPrev.xp + xpGained,
    attempted: wPrev.attempted + 1,
    correct: wPrev.correct + (correct ? 1 : 0),
    streak: newStreak,
    bestStreak: Math.max(wPrev.bestStreak, newStreak),
    recentResults: newRecent,
    seenExerciseIds: Array.from(seenSet),
    weakSkills,
    lastPlayedAt: iso,
  };

  // Review queue (spaced repetition for missed skills/exercises)
  let reviewQueue = [...refreshed.reviewQueue];
  let masteredFromReview = false;
  const existingIdx = reviewQueue.findIndex((r) => r.exerciseId === exercise.id);

  if (!correct) {
    if (existingIdx >= 0) {
      reviewQueue[existingIdx] = {
        ...reviewQueue[existingIdx],
        wrongCount: reviewQueue[existingIdx].wrongCount + 1,
        masteredStreak: 0,
        lastReviewedAt: iso,
      };
    } else {
      reviewQueue.unshift({
        exerciseId: exercise.id,
        worldId: exercise.worldId,
        skillTag: exercise.skillTag,
        wrongCount: 1,
        masteredStreak: 0,
        addedAt: iso,
        lastReviewedAt: iso,
      });
    }
  } else if (existingIdx >= 0) {
    const nextMastered = reviewQueue[existingIdx].masteredStreak + 1;
    if (nextMastered >= 2) {
      reviewQueue.splice(existingIdx, 1);
      masteredFromReview = true;
    } else {
      reviewQueue[existingIdx] = {
        ...reviewQueue[existingIdx],
        masteredStreak: nextMastered,
        lastReviewedAt: iso,
      };
    }
  }

  // History entry (cap at 400 recent entries)
  const historyEntry: HistoryEntry = {
    id: `${exercise.id}-${now.getTime()}`,
    timestamp: iso,
    exerciseId: exercise.id,
    worldId: exercise.worldId,
    difficulty: exercise.difficulty,
    skillTag: exercise.skillTag,
    correct,
    userAnswer,
    correctAnswer: exercise.correctAnswer,
    usedHint,
    mode,
  };
  const nextHistory = [historyEntry, ...refreshed.history].slice(0, 400);

  // Daily missions update
  const nextMissions = refreshed.dailyMissions.map((m) => {
    if (m.claimed) return m;
    let delta = 0;
    if (m.kind === 'world_attempts' && m.worldId === exercise.worldId) delta = 1;
    if (m.kind === 'total_correct' && correct) delta = 1;
    if (m.kind === 'stars_earned') delta = starsGained;
    if (m.kind === 'review_practice' && mode === 'review' && correct) delta = 1;
    if (delta === 0) return m;
    return { ...m, progress: Math.min(m.target, m.progress + delta) };
  });

  // Daily log for 7-day parent chart
  const dailyLog = [...refreshed.dailyLog];
  const dayIdx = dailyLog.findIndex((d) => d.date === today);
  if (dayIdx >= 0) {
    dailyLog[dayIdx] = {
      ...dailyLog[dayIdx],
      attempts: dailyLog[dayIdx].attempts + 1,
      correct: dailyLog[dayIdx].correct + (correct ? 1 : 0),
      starsEarned: dailyLog[dayIdx].starsEarned + starsGained,
    };
  } else {
    dailyLog.push({
      date: today,
      attempts: 1,
      correct: correct ? 1 : 0,
      starsEarned: starsGained,
    });
  }
  const trimmedDailyLog = dailyLog.slice(-30);

  const { streakDays, bestStreakDays } = updateStreakDays(refreshed, today);
  const nextXp = refreshed.xp + xpGained;
  const nextExplorerLevel = Math.floor(nextXp / XP_PER_EXPLORER_LEVEL) + 1;

  const diagnosticSummary =
    mode === 'diagnostic'
      ? { ...refreshed.diagnosticSummary, [exercise.worldId]: correct }
      : refreshed.diagnosticSummary;

  const nextProgress: PlayerProgress = {
    ...refreshed,
    stars: refreshed.stars + starsGained,
    coins: refreshed.coins + coinsGained,
    xp: nextXp,
    explorerLevel: nextExplorerLevel,
    streakDays,
    bestStreakDays,
    lastActiveDate: today,
    totalMinutesEstimate: Number((refreshed.totalMinutesEstimate + 0.6).toFixed(1)),
    worlds: {
      ...refreshed.worlds,
      [exercise.worldId]: nextWorld,
    },
    reviewQueue,
    history: nextHistory,
    dailyMissions: nextMissions,
    diagnosticSummary,
    dailyLog: trimmedDailyLog,
  };

  const newlyUnlockedBadges = evaluateNewBadges(nextProgress, { masteredFromReview });
  if (newlyUnlockedBadges.length > 0) {
    nextProgress.unlockedBadges = Array.from(new Set([...nextProgress.unlockedBadges, ...newlyUnlockedBadges]));
  }

  return {
    progress: nextProgress,
    starsGained,
    coinsGained,
    xpGained,
    levelBefore,
    levelAfter: nextLevel,
    newlyUnlockedBadges,
    masteredFromReview,
  };
}

export function finalizeDiagnostic(progress: PlayerProgress, now = new Date()): PlayerProgress {
  const worlds = { ...progress.worlds };
  for (const wId of WORLD_IDS) {
    const gotRight = progress.diagnosticSummary[wId];
    if (gotRight === true && worlds[wId].level < 3) {
      worlds[wId] = { ...worlds[wId], level: 3 };
    } else if (gotRight === false && worlds[wId].level > 1) {
      worlds[wId] = { ...worlds[wId], level: 1 };
    }
  }
  const updated: PlayerProgress = {
    ...progress,
    diagnosticCompleted: true,
    diagnosticCompletedAt: now.toISOString(),
    worlds,
  };
  const newBadges = evaluateNewBadges(updated, { masteredFromReview: false });
  if (newBadges.length > 0) {
    updated.unlockedBadges = Array.from(new Set([...updated.unlockedBadges, ...newBadges]));
  }
  return updated;
}

export function claimDailyMission(progress: PlayerProgress, missionId: string): PlayerProgress {
  const target = progress.dailyMissions.find((m) => m.id === missionId);
  if (!target || target.claimed || target.progress < target.target) return progress;
  const updated: PlayerProgress = {
    ...progress,
    coins: progress.coins + target.rewardCoins,
    stars: progress.stars + target.rewardStars,
    xp: progress.xp + 20,
    explorerLevel: Math.floor((progress.xp + 20) / XP_PER_EXPLORER_LEVEL) + 1,
    dailyMissions: progress.dailyMissions.map((m) =>
      m.id === missionId ? { ...m, claimed: true } : m
    ),
  };
  const badges = evaluateNewBadges(updated, { claimedMission: true });
  if (badges.length > 0) {
    updated.unlockedBadges = Array.from(new Set([...updated.unlockedBadges, ...badges]));
  }
  return updated;
}

export function evaluateNewBadges(
  progress: PlayerProgress,
  flags: { masteredFromReview?: boolean; claimedMission?: boolean } = {}
): string[] {
  const unlocked = new Set(progress.unlockedBadges);
  const newly: string[] = [];
  const grant = (id: string, condition: boolean) => {
    if (condition && !unlocked.has(id)) {
      unlocked.add(id);
      newly.push(id);
    }
  };

  const worldsArr = WORLD_IDS.map((id) => progress.worlds[id]);
  const totalAttempts = worldsArr.reduce((s, w) => s + w.attempted, 0);
  const totalCorrect = worldsArr.reduce((s, w) => s + w.correct, 0);
  const visitedWorlds = worldsArr.filter((w) => w.attempted > 0).length;
  const bestStreak = Math.max(0, ...worldsArr.map((w) => w.bestStreak));
  const maxLevel = Math.max(1, ...worldsArr.map((w) => w.level));

  grant('first_step', totalAttempts >= 1);
  grant('diagnostic_done', progress.diagnosticCompleted);
  grant('explorer_5_worlds', visitedWorlds >= 5);
  grant('all_10_worlds', visitedWorlds >= 10);
  grant('streak_5', bestStreak >= 5);
  grant('level_3_any', maxLevel >= 3);
  grant('level_5_any', maxLevel >= 5);
  grant('correct_25', totalCorrect >= 25);
  grant('correct_100', totalCorrect >= 100);
  grant('review_hero', Boolean(flags.masteredFromReview));
  grant('mission_claimed', Boolean(flags.claimedMission) || progress.dailyMissions.some((m) => m.claimed));
  grant('streak_3_days', progress.streakDays >= 3);
  grant('math_fan', progress.worlds.matematicas.correct >= 10);
  grant('word_fan', progress.worlds.lenguaje.correct >= 10);
  grant('art_coder', progress.worlds.artistica.correct >= 1 && progress.worlds.tecnologia.correct >= 1);
  grant('stars_200', progress.stars >= 200);

  return newly;
}

export function getGlobalStats(progress: PlayerProgress) {
  const worldsArr = WORLD_IDS.map((id) => progress.worlds[id]);
  const totalAttempted = worldsArr.reduce((s, w) => s + w.attempted, 0);
  const totalCorrect = worldsArr.reduce((s, w) => s + w.correct, 0);
  const accuracy = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
  const visitedWorlds = worldsArr.filter((w) => w.attempted > 0).length;
  const uniqueSeen = worldsArr.reduce((s, w) => s + w.seenExerciseIds.length, 0);
  const xpIntoLevel = progress.xp % XP_PER_EXPLORER_LEVEL;
  const levelProgressPct = Math.round((xpIntoLevel / XP_PER_EXPLORER_LEVEL) * 100);

  return {
    totalAttempted,
    totalCorrect,
    accuracy,
    visitedWorlds,
    uniqueSeen,
    xpIntoLevel,
    levelProgressPct,
    reviewCount: progress.reviewQueue.length,
  };
}

export function getParentRecommendations(progress: PlayerProgress): { title: string; detail: string; worldId?: WorldId; tone: 'focus' | 'praise' | 'habit' }[] {
  const recs: { title: string; detail: string; worldId?: WorldId; tone: 'focus' | 'praise' | 'habit' }[] = [];
  const stats = getGlobalStats(progress);

  if (!progress.diagnosticCompleted) {
    recs.push({
      title: 'Realizar la evaluación diagnóstica',
      detail: 'Ayudará a ajustar automáticamente el nivel inicial de Mateo en los 10 mundos (Colombia 1°-2° y México Fase 3).',
      tone: 'habit',
    });
  }

  if (progress.reviewQueue.length > 0) {
    const topWorld = progress.reviewQueue[0].worldId;
    recs.push({
      title: `Reforzar ${progress.reviewQueue.length} ${progress.reviewQueue.length === 1 ? 'reto pendiente' : 'retos pendientes'} en Repaso Inteligente`,
      detail: `Practicar primero ${WORLD_MAP[topWorld].name} en sesiones cortas de 5 minutos ayuda a consolidar lo que todavía no domina.`,
      worldId: topWorld,
      tone: 'focus',
    });
  }

  const played = WORLD_IDS
    .map((id) => ({ id, wp: progress.worlds[id] }))
    .filter((x) => x.wp.attempted >= 2)
    .map((x) => ({ ...x, acc: Math.round((x.wp.correct / x.wp.attempted) * 100) }))
    .sort((a, b) => a.acc - b.acc);

  if (played.length > 0 && played[0].acc < 70) {
    const weakest = WORLD_MAP[played[0].id];
    recs.push({
      title: `Acompañamiento cercano en ${weakest.name}`,
      detail: `Actualmente tiene ${played[0].acc}% de acierto. Lean juntos las pistas en voz alta y celebren cada intento sin presión.`,
      worldId: weakest.id,
      tone: 'focus',
    });
  }

  if (played.length > 0 && played[played.length - 1].acc >= 80) {
    const strongest = WORLD_MAP[played[played.length - 1].id];
    recs.push({
      title: `Gran fortaleza en ${strongest.name}`,
      detail: `Mateo alcanza ${played[played.length - 1].acc}% de precisión en ${strongest.placeName}. Felicítalo por su constancia.`,
      worldId: strongest.id,
      tone: 'praise',
    });
  }

  const unvisited = WORLD_IDS.filter((id) => progress.worlds[id].attempted === 0);
  if (unvisited.length > 0) {
    recs.push({
      title: `Explorar nuevos mundos (${unvisited.length} por abrir)`,
      detail: `Sugerencia para la próxima sesión: visitar ${WORLD_MAP[unvisited[0]].name} (${WORLD_MAP[unvisited[0]].placeName}).`,
      worldId: unvisited[0],
      tone: 'habit',
    });
  }

  if (stats.totalAttempted >= 5) {
    recs.push({
      title: 'Ritmo ideal para 7 años',
      detail: 'Mantengan sesiones alegres de 10 a 15 minutos con pausas activas en la Cancha del Sol y mucha hidratación.',
      tone: 'habit',
    });
  }

  return recs.slice(0, 4);
}
