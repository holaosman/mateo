import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXERCISE_BANK,
  EXERCISES_BY_WORLD,
  buildDiagnosticSession,
  buildWorldSession,
  evaluateArrowPath,
} from '../data/exerciseBank';
import { WORLD_IDS } from '../constants/worlds';
import {
  applyExerciseAnswer,
  claimDailyMission,
  computeAdaptiveLevel,
  createInitialProgress,
  finalizeDiagnostic,
  getGlobalStats,
  getParentRecommendations,
} from './adaptive';

test('exercise bank contains at least 1,100 unique valid exercises across all 10 worlds', () => {
  assert.ok(EXERCISE_BANK.length >= 1100, `Expected >= 1100 exercises, got ${EXERCISE_BANK.length}`);
  const ids = new Set<string>();
  for (const wId of WORLD_IDS) {
    assert.ok(EXERCISES_BY_WORLD[wId].length >= 100, `World ${wId} should have >= 100 exercises`);
  }
  for (const ex of EXERCISE_BANK) {
    assert.ok(!ids.has(ex.id), `Duplicate exercise id: ${ex.id}`);
    ids.add(ex.id);
    assert.ok(ex.prompt.trim().length > 5, `Empty prompt for ${ex.id}`);
    assert.ok(ex.explanation.trim().length > 5, `Empty explanation for ${ex.id}`);
    if (ex.type === 'multiple_choice' || ex.type === 'visual_count') {
      assert.ok(ex.options.includes(ex.correctAnswer), `Correct answer missing in options for ${ex.id}`);
      assert.equal(new Set(ex.options).size, ex.options.length, `Duplicate options in ${ex.id}`);
    }
    if (ex.type === 'ordering') {
      assert.ok(ex.orderedAnswer && ex.orderedAnswer.length >= 3, `Invalid ordering for ${ex.id}`);
    }
    if (ex.type === 'color_mixer') {
      assert.equal(ex.colorPair?.length, 2, `Color mixer requires 2 primaries: ${ex.id}`);
    }
  }
});

test('adaptive difficulty promotes on 3 streak and gently demotes on 2 wrongs', () => {
  assert.equal(computeAdaptiveLevel(1, 3, [true, true, true]), 2);
  assert.equal(computeAdaptiveLevel(5, 5, [true, true, true, true]), 5);
  assert.equal(computeAdaptiveLevel(3, 0, [true, false, false]), 2);
  assert.equal(computeAdaptiveLevel(1, 0, [false, false]), 1);
});

test('wrong answer adds exercise to review queue and 2 right answers master it', () => {
  const sample = EXERCISES_BY_WORLD.matematicas[0];
  let p = createInitialProgress('2026-12-23');
  const r1 = applyExerciseAnswer(p, {
    exercise: sample,
    correct: false,
    userAnswer: '0',
    usedHint: false,
    mode: 'adventure',
    now: new Date('2026-12-23T12:00:00Z'),
  });
  p = r1.progress;
  assert.equal(p.reviewQueue.length, 1);
  assert.equal(p.reviewQueue[0].exerciseId, sample.id);

  const r2 = applyExerciseAnswer(p, {
    exercise: sample,
    correct: true,
    userAnswer: sample.correctAnswer,
    usedHint: false,
    mode: 'review',
    now: new Date('2026-12-23T12:05:00Z'),
  });
  p = r2.progress;
  assert.equal(p.reviewQueue.length, 1);
  assert.equal(p.reviewQueue[0].masteredStreak, 1);

  const r3 = applyExerciseAnswer(p, {
    exercise: sample,
    correct: true,
    userAnswer: sample.correctAnswer,
    usedHint: false,
    mode: 'review',
    now: new Date('2026-12-23T12:10:00Z'),
  });
  p = r3.progress;
  assert.equal(p.reviewQueue.length, 0);
  assert.equal(r3.masteredFromReview, true);
  assert.ok(p.unlockedBadges.includes('review_hero'));
});

test('diagnostic session covers all 10 worlds and updates starting levels', () => {
  const diag = buildDiagnosticSession(2026);
  assert.equal(diag.length, 10);
  assert.equal(new Set(diag.map((d) => d.worldId)).size, 10);

  let p = createInitialProgress('2026-12-23');
  for (let i = 0; i < diag.length; i++) {
    p = applyExerciseAnswer(p, {
      exercise: diag[i],
      correct: i % 2 === 0,
      userAnswer: i % 2 === 0 ? diag[i].correctAnswer : 'wrong',
      usedHint: false,
      mode: 'diagnostic',
      now: new Date('2026-12-23T12:00:00Z'),
    }).progress;
  }
  p = finalizeDiagnostic(p, new Date('2026-12-23T12:15:00Z'));
  assert.equal(p.diagnosticCompleted, true);
  assert.ok(p.unlockedBadges.includes('diagnostic_done'));
  assert.equal(p.worlds[diag[0].worldId].level, 3);
  assert.equal(p.worlds[diag[1].worldId].level, 1);
});

test('daily missions progress and reward coins/stars when claimed', () => {
  let p = createInitialProgress('2026-12-23');
  const startCoins = p.coins;
  const mission = p.dailyMissions.find((m) => m.kind === 'total_correct')!;
  const ex = EXERCISES_BY_WORLD.ingles[0];
  for (let i = 0; i < mission.target; i++) {
    p = applyExerciseAnswer(p, {
      exercise: ex,
      correct: true,
      userAnswer: ex.correctAnswer,
      usedHint: false,
      mode: 'adventure',
      now: new Date('2026-12-23T12:00:00Z'),
    }).progress;
  }
  const beforeClaim = p.coins;
  assert.ok(beforeClaim > startCoins);
  p = claimDailyMission(p, mission.id);
  assert.equal(p.coins, beforeClaim + mission.rewardCoins);
  assert.equal(p.dailyMissions.find((m) => m.id === mission.id)?.claimed, true);
});

test('arrow path evaluator detects goal, obstacle collision, and bounds', () => {
  assert.equal(evaluateArrowPath(4, [0, 0], [2, 0], [], ['R', 'R']).reached, true);
  assert.equal(evaluateArrowPath(4, [0, 0], [2, 0], [[1, 0]], ['R', 'R']).hitObstacle, true);
  assert.equal(evaluateArrowPath(4, [0, 0], [2, 0], [], ['L']).outOfBounds, true);
  assert.equal(evaluateArrowPath(4, [0, 0], [2, 1], [[1, 0]], ['D', 'R', 'R']).reached, true);
});

test('world session builder returns requested unique exercises and recommendations work', () => {
  const p = createInitialProgress('2026-12-23');
  const sess = buildWorldSession('tecnologia', p.worlds.tecnologia, 5, 42);
  assert.equal(sess.length, 5);
  assert.equal(new Set(sess.map((s) => s.id)).size, 5);
  assert.ok(sess.some((s) => s.type === 'arrow_path' || s.type === 'ordering'));
  const stats = getGlobalStats(p);
  assert.equal(stats.totalAttempted, 0);
  const recs = getParentRecommendations(p);
  assert.ok(recs.length >= 1);
});
