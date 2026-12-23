import { useCallback, useEffect, useState } from 'react';
import { WORLD_MAP } from './constants/worlds';
import {
  EXERCISE_BY_ID,
  buildDiagnosticSession,
  buildWorldSession,
  getTotalBankCount,
} from './data/exerciseBank';
import {
  applyExerciseAnswer,
  claimDailyMission,
  finalizeDiagnostic,
  getGlobalStats,
} from './engine/adaptive';
import { loadProgress, resetProgressStorage, saveProgress } from './utils/storage';
import { playClick, playCoin, playCorrect, playFanfare, playWrong } from './utils/sound';
import type { AppView, Exercise, PlayerProgress, SessionState, ShopItem, WorldId } from './types';
import { TitleScreen } from './components/TitleScreen';
import { TopHud } from './components/TopHud';
import { WorldMap } from './components/WorldMap';
import { ExerciseStage } from './components/ExerciseStage';
import { SessionSummary } from './components/SessionSummary';
import { ReviewView } from './components/ReviewView';
import { RewardsView } from './components/RewardsView';
import { ParentDashboard } from './components/ParentDashboard';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [view, setView] = useState<AppView>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      return 'map';
    }
    return 'title';
  });
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId>('matematicas');
  const [session, setSession] = useState<SessionState | null>(null);

  // Persist progress changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Sync game state attribute for accessibility & verification
  useEffect(() => {
    document.body.dataset.state = view === 'title' ? 'title' : view === 'summary' ? 'gameover' : 'playing';
  }, [view]);

  const stats = getGlobalStats(progress);

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const handleNavigate = useCallback(
    (next: AppView) => {
      playClick(progress.muted);
      setView(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progress.muted]
  );

  const startWorldSession = useCallback(
    (worldId: WorldId) => {
      playClick(progress.muted);
      const wp = progress.worlds[worldId];
      const exercises = buildWorldSession(worldId, wp, 5, Date.now());
      setSelectedWorldId(worldId);
      setSession({
        mode: 'adventure',
        worldId,
        title: WORLD_MAP[worldId].placeName,
        exercises,
        currentIndex: 0,
        correctCount: 0,
        wrongCount: 0,
        starsEarned: 0,
        coinsEarned: 0,
        hintsUsed: 0,
        startedAt: new Date().toISOString(),
        levelBefore: wp.level,
        levelAfter: wp.level,
        newlyUnlockedBadges: [],
        results: [],
      });
      setView('session');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progress]
  );

  const startDiagnostic = useCallback(() => {
    playClick(progress.muted);
    const exercises = buildDiagnosticSession(2026 + Math.floor(Date.now() / 60000));
    setSession({
      mode: 'diagnostic',
      worldId: null,
      title: 'Evaluación diagnóstica',
      exercises,
      currentIndex: 0,
      correctCount: 0,
      wrongCount: 0,
      starsEarned: 0,
      coinsEarned: 0,
      hintsUsed: 0,
      startedAt: new Date().toISOString(),
      newlyUnlockedBadges: [],
      results: [],
    });
    setView('session');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [progress.muted]);

  const startReviewSession = useCallback(
    (worldId?: WorldId) => {
      const items = worldId
        ? progress.reviewQueue.filter((q) => q.worldId === worldId)
        : progress.reviewQueue;
      const exercises = items
        .slice(0, 6)
        .map((q) => EXERCISE_BY_ID[q.exerciseId])
        .filter((e): e is Exercise => Boolean(e));
      if (exercises.length === 0) {
        setView('review');
        return;
      }
      playClick(progress.muted);
      setSession({
        mode: 'review',
        worldId: worldId ?? null,
        title: 'Repaso inteligente',
        exercises,
        currentIndex: 0,
        correctCount: 0,
        wrongCount: 0,
        starsEarned: 0,
        coinsEarned: 0,
        hintsUsed: 0,
        startedAt: new Date().toISOString(),
        newlyUnlockedBadges: [],
        results: [],
      });
      setView('session');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progress.reviewQueue, progress.muted]
  );

  const handleSubmitAnswer = useCallback(
    ({
      exercise,
      correct,
      userAnswer,
      usedHint,
    }: {
      exercise: Exercise;
      correct: boolean;
      userAnswer: string;
      usedHint: boolean;
    }) => {
      if (correct) playCorrect(progress.muted);
      else playWrong(progress.muted);

      const outcome = applyExerciseAnswer(progress, {
        exercise,
        correct,
        userAnswer,
        usedHint,
        mode: session?.mode ?? 'adventure',
      });
      setProgress(outcome.progress);

      setSession((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          correctCount: prev.correctCount + (correct ? 1 : 0),
          wrongCount: prev.wrongCount + (correct ? 0 : 1),
          starsEarned: prev.starsEarned + outcome.starsGained,
          coinsEarned: prev.coinsEarned + outcome.coinsGained,
          hintsUsed: prev.hintsUsed + (usedHint ? 1 : 0),
          levelAfter: prev.worldId === exercise.worldId ? outcome.levelAfter : prev.levelAfter,
          newlyUnlockedBadges: Array.from(
            new Set([...prev.newlyUnlockedBadges, ...outcome.newlyUnlockedBadges])
          ),
          results: [
            ...prev.results,
            { exerciseId: exercise.id, worldId: exercise.worldId, correct, prompt: exercise.prompt },
          ],
        };
      });

      return {
        starsGained: outcome.starsGained,
        coinsGained: outcome.coinsGained,
        levelChanged:
          outcome.levelAfter !== outcome.levelBefore
            ? { from: outcome.levelBefore, to: outcome.levelAfter }
            : undefined,
      };
    },
    [progress, session?.mode]
  );

  const handleNextExercise = useCallback(() => {
    if (!session) return;
    if (session.currentIndex + 1 >= session.exercises.length) {
      playFanfare(progress.muted);
      if (session.mode === 'diagnostic') {
        setProgress((prev) => {
          const fin = finalizeDiagnostic(prev);
          const added = fin.unlockedBadges.filter((b) => !prev.unlockedBadges.includes(b));
          if (added.length > 0) {
            setSession((s) =>
              s ? { ...s, newlyUnlockedBadges: Array.from(new Set([...s.newlyUnlockedBadges, ...added])) } : s
            );
          }
          return fin;
        });
      }
      setView('summary');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      playClick(progress.muted);
      setSession((prev) => (prev ? { ...prev, currentIndex: prev.currentIndex + 1 } : prev));
    }
  }, [session, progress.muted]);

  const handleClaimMission = useCallback(
    (missionId: string) => {
      playCoin(progress.muted);
      setProgress((prev) => claimDailyMission(prev, missionId));
    },
    [progress.muted]
  );

  const handleBuyItem = useCallback(
    (item: ShopItem) => {
      setProgress((prev) => {
        if (prev.coins < item.price || prev.ownedItems.includes(item.id)) return prev;
        playCoin(prev.muted);
        return {
          ...prev,
          coins: prev.coins - item.price,
          ownedItems: [...prev.ownedItems, item.id],
          equippedItems: { ...prev.equippedItems, [item.slot]: item.id },
        };
      });
    },
    []
  );

  const handleEquipItem = useCallback((item: ShopItem) => {
    setProgress((prev) => {
      if (!prev.ownedItems.includes(item.id)) return prev;
      playClick(prev.muted);
      const isCurrently = prev.equippedItems[item.slot] === item.id;
      const nextEq = { ...prev.equippedItems };
      if (isCurrently) delete nextEq[item.slot];
      else nextEq[item.slot] = item.id;
      return { ...prev, equippedItems: nextEq };
    });
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
    setSession(null);
  }, []);

  if (view === 'title') {
    return (
      <TitleScreen
        hasProgress={stats.totalAttempted > 0}
        diagnosticCompleted={progress.diagnosticCompleted}
        totalExercises={getTotalBankCount()}
        explorerLevel={progress.explorerLevel}
        stars={progress.stars}
        onStartAdventure={() => handleNavigate('map')}
        onStartDiagnostic={startDiagnostic}
        onOpenParent={() => handleNavigate('parent')}
      />
    );
  }

  const currentExercise = session?.exercises[session.currentIndex];

  return (
    <div className="min-h-screen atlas-canvas flex flex-col">
      <TopHud
        view={view}
        stars={progress.stars}
        coins={progress.coins}
        streakDays={progress.streakDays}
        explorerLevel={progress.explorerLevel}
        reviewCount={progress.reviewQueue.length}
        muted={progress.muted}
        onNavigate={handleNavigate}
        onToggleMute={handleToggleMute}
      />

      <main className="flex-1 pb-12">
        {view === 'map' && (
          <WorldMap
            progress={progress}
            selectedWorldId={selectedWorldId}
            onSelectWorld={setSelectedWorldId}
            onPlayWorld={startWorldSession}
            onStartDiagnostic={startDiagnostic}
            onStartReview={() => startReviewSession()}
            onClaimMission={handleClaimMission}
          />
        )}

        {view === 'session' && session && currentExercise && (
          <ExerciseStage
            session={session}
            currentExercise={currentExercise}
            muted={progress.muted}
            onSubmitAnswer={handleSubmitAnswer}
            onNext={handleNextExercise}
            onExit={() => handleNavigate('map')}
          />
        )}

        {view === 'summary' && session && (
          <SessionSummary
            session={session}
            onPlayAgain={() => {
              if (session.mode === 'diagnostic') {
                handleNavigate('map');
              } else if (session.mode === 'review') {
                startReviewSession();
              } else if (session.worldId) {
                startWorldSession(session.worldId);
              } else {
                handleNavigate('map');
              }
            }}
            onGoToMap={() => handleNavigate('map')}
            onGoToReview={() => startReviewSession()}
          />
        )}

        {view === 'review' && (
          <ReviewView
            progress={progress}
            onStartReview={startReviewSession}
            onGoToMap={() => handleNavigate('map')}
          />
        )}

        {view === 'rewards' && (
          <RewardsView
            progress={progress}
            onBuyItem={handleBuyItem}
            onEquipItem={handleEquipItem}
          />
        )}

        {view === 'parent' && (
          <ParentDashboard
            progress={progress}
            onStartDiagnostic={startDiagnostic}
            onPlayWorld={startWorldSession}
            onImportProgress={(next) => setProgress(next)}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>
    </div>
  );
}
