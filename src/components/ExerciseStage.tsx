import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, HelpCircle, Lightbulb, Star, XCircle } from 'lucide-react';
import { ASSETS } from '../constants/assets';
import { DIFFICULTY_LABELS, WORLD_MAP } from '../constants/worlds';
import type { ArrowDirection, Exercise, SessionState } from '../types';
import { AssetImage } from './AssetImage';
import { DynamicIcon } from './Icons';
import {
  ActiveMovementTimer,
  AnalogClock,
  ArrowPathLab,
  ColombianCoins,
  ColorMixerLab,
  ShapeIllustration,
  VisualCountBoard,
} from './VisualWidgets';

interface ExerciseStageProps {
  session: SessionState;
  currentExercise: Exercise;
  muted: boolean;
  onSubmitAnswer: (result: {
    exercise: Exercise;
    correct: boolean;
    userAnswer: string;
    usedHint: boolean;
  }) => { starsGained: number; coinsGained: number; levelChanged?: { from: number; to: number } };
  onNext: () => void;
  onExit: () => void;
}

export function ExerciseStage({
  session,
  currentExercise,
  onSubmitAnswer,
  onNext,
  onExit,
}: ExerciseStageProps) {
  const world = WORLD_MAP[currentExercise.worldId];
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    userAnswer: string;
    starsGained: number;
    coinsGained: number;
    levelChanged?: { from: number; to: number };
  } | null>(null);
  const [orderingSelection, setOrderingSelection] = useState<string[]>([]);

  useEffect(() => {
    setShowHint(false);
    setFeedback(null);
    setOrderingSelection([]);
  }, [currentExercise.id, session.currentIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onExit();
        return;
      }
      if (feedback && e.key === 'Enter') {
        e.preventDefault();
        onNext();
        return;
      }
      if (
        !feedback &&
        (currentExercise.type === 'multiple_choice' || currentExercise.type === 'visual_count') &&
        ['1', '2', '3', '4'].includes(e.key)
      ) {
        const idx = Number(e.key) - 1;
        const opt = currentExercise.options[idx];
        if (opt) handleChoice(opt);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [feedback, currentExercise, onNext, onExit]);

  const handleChoice = (option: string) => {
    if (feedback) return;
    const isCorrect = option === currentExercise.correctAnswer;
    const res = onSubmitAnswer({
      exercise: currentExercise,
      correct: isCorrect,
      userAnswer: option,
      usedHint: showHint,
    });
    setFeedback({ correct: isCorrect, userAnswer: option, ...res });
  };

  const handleOrderingSubmit = () => {
    if (feedback || !currentExercise.orderedAnswer) return;
    if (orderingSelection.length !== currentExercise.orderedAnswer.length) return;
    const isCorrect = orderingSelection.every((val, i) => val === currentExercise.orderedAnswer![i]);
    const userStr = orderingSelection.join(' → ');
    const res = onSubmitAnswer({
      exercise: currentExercise,
      correct: isCorrect,
      userAnswer: userStr,
      usedHint: showHint,
    });
    setFeedback({ correct: isCorrect, userAnswer: userStr, ...res });
  };

  const handleColorMix = (pair: [string, string]) => {
    if (feedback || !currentExercise.colorPair) return;
    const expected = [...currentExercise.colorPair].sort().join('+');
    const actual = [...pair].sort().join('+');
    const isCorrect = actual === expected;
    const res = onSubmitAnswer({
      exercise: currentExercise,
      correct: isCorrect,
      userAnswer: pair.join(' + '),
      usedHint: showHint,
    });
    setFeedback({ correct: isCorrect, userAnswer: pair.join(' + '), ...res });
  };

  const handleArrowComplete = (reached: boolean, dirs: ArrowDirection[]) => {
    if (feedback) return;
    const res = onSubmitAnswer({
      exercise: currentExercise,
      correct: reached,
      userAnswer: `${dirs.length} pasos`,
      usedHint: showHint,
    });
    setFeedback({ correct: reached, userAnswer: `${dirs.length} pasos`, ...res });
  };

  const handleMovementDone = () => {
    if (feedback) return;
    const res = onSubmitAnswer({
      exercise: currentExercise,
      correct: true,
      userAnswer: 'completado',
      usedHint: showHint,
    });
    setFeedback({ correct: true, userAnswer: 'completado', ...res });
  };

  const companionSrc =
    currentExercise.companion === 'tuca'
      ? ASSETS.tuca
      : currentExercise.companion === 'oso'
      ? ASSETS.oso
      : ASSETS.mateo;

  const progressPct = Math.round(((session.currentIndex + (feedback ? 1 : 0)) / session.exercises.length) * 100);
  const vd = currentExercise.visualData;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5">
      {/* Top Session Bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onExit}
          className="story-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-ink-muted hover:text-ink hover:bg-parchment-deep cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver al mapa</span>
        </button>

        <div className="flex-1 max-w-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted mb-1 tabular-nums">
            <span>{session.title}</span>
            <span>
              {session.currentIndex + 1}/{session.exercises.length}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-parchment-deep overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: world.accent }}
            />
          </div>
        </div>

        <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-ink-muted whitespace-nowrap">
          <DynamicIcon name={world.iconName} className="w-4 h-4" style={{ color: world.accent }} />
          <span>{DIFFICULTY_LABELS[currentExercise.difficulty].name}</span>
        </div>
      </div>

      {/* Main Interactive Card */}
      <article className="story-card rounded-3xl p-5 sm:p-8 animate-pop-in">
        {/* Companion + Curriculum Quiet Context */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#efe5d0]">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#e5d9c0] bg-parchment shrink-0">
              <AssetImage
                src={companionSrc}
                alt={world.companionName}
                className="w-full h-full object-cover"
                fallbackLabel={world.companionName}
              />
            </div>
            <div>
              <div className="text-xs font-bold" style={{ color: world.accent }}>
                {world.placeName} · {world.shortName}
              </div>
              <div className="text-xs text-ink-muted">
                {session.mode === 'diagnostic'
                  ? 'Evaluación diagnóstica'
                  : session.mode === 'review'
                  ? 'Repaso de maestría'
                  : `Nivel ${currentExercise.difficulty} de 5`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="story-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-ink bg-parchment hover:bg-parchment-deep cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="w-4 h-4 text-gold-dorado" aria-hidden="true" />
            <span>{showHint ? 'Ocultar pista' : 'Ver pista'}</span>
          </button>
        </div>

        {/* Optional Hint */}
        {showHint && (
          <div className="mt-4 p-3.5 rounded-2xl bg-[#fdf6e2] border border-[#ebd79e] flex items-start gap-2.5 text-sm text-ink">
            <HelpCircle className="w-4 h-4 text-gold-dorado shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>Pista de {world.companionName}:</strong> {currentExercise.hint}
            </span>
          </div>
        )}

        {/* Question Prompt */}
        <h2 className="mt-5 text-xl sm:text-2xl font-extrabold text-ink leading-snug">
          {currentExercise.prompt}
        </h2>

        {/* Visual Stage for Rich Exercises */}
        {vd && (
          <div className="mt-5 p-4 sm:p-5 rounded-2xl bg-parchment border border-[#e7dcc5] flex flex-col items-center justify-center">
            {vd.kind === 'count_group' && vd.count && (
              <VisualCountBoard count={vd.count} symbol={vd.symbol} label={vd.itemLabel} />
            )}

            {vd.kind === 'addition_groups' && vd.countA && vd.countB && (
              <div className="flex flex-wrap items-center justify-center gap-4">
                <div className="flex flex-wrap gap-1.5 max-w-[160px] justify-center p-3 rounded-xl bg-white border border-[#e5d9c0]">
                  {Array.from({ length: vd.countA }).map((_, i) => (
                    <span key={i} className="text-2xl">{vd.symbol}</span>
                  ))}
                </div>
                <span className="text-3xl font-extrabold text-emerald-andes">+</span>
                <div className="flex flex-wrap gap-1.5 max-w-[160px] justify-center p-3 rounded-xl bg-white border border-[#e5d9c0]">
                  {Array.from({ length: vd.countB }).map((_, i) => (
                    <span key={i} className="text-2xl">{vd.symbol}</span>
                  ))}
                </div>
              </div>
            )}

            {vd.kind === 'subtraction_group' && vd.countA && vd.removed !== undefined && (
              <div className="flex flex-wrap gap-2 max-w-md justify-center">
                {Array.from({ length: vd.countA }).map((_, i) => {
                  const gone = i >= vd.countA! - vd.removed!;
                  return (
                    <span
                      key={i}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl border ${
                        gone ? 'opacity-30 line-through bg-terracotta/10 border-terracotta/30' : 'bg-white border-[#e5d9c0]'
                      }`}
                    >
                      {vd.symbol}
                    </span>
                  );
                })}
              </div>
            )}

            {vd.kind === 'clock' && (
              <AnalogClock hour={vd.hour} minute={vd.minute} />
            )}

            {vd.kind === 'coins' && vd.coins && (
              <ColombianCoins coins={vd.coins} />
            )}

            {vd.kind === 'shapes' && vd.shape && (
              <ShapeIllustration shape={vd.shape} color={vd.color} />
            )}

            {vd.kind === 'sequence' && vd.sequence && (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {vd.sequence.map((tok, i) => (
                  <span
                    key={i}
                    className={`min-w-[52px] h-14 px-3 rounded-2xl flex items-center justify-center text-xl font-extrabold border-2 tabular-nums ${
                      tok === '?'
                        ? 'bg-[#fef3c7] border-gold-dorado text-[#9a5f08]'
                        : 'bg-white border-[#e5d9c0] text-ink'
                    }`}
                  >
                    {tok}
                  </span>
                ))}
              </div>
            )}

            {vd.kind === 'story_card' && (
              <div className="w-full max-w-xl text-left">
                <div className="text-sm font-extrabold text-terracotta mb-1">{vd.storyTitle}</div>
                <p className="text-base text-ink leading-relaxed">{vd.storyText}</p>
              </div>
            )}

            {vd.kind === 'emotion_scene' && (
              <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left max-w-lg">
                <span className="text-5xl" aria-hidden="true">{vd.emotionEmoji}</span>
                <p className="text-base font-medium text-ink leading-relaxed">{vd.sceneCaption}</p>
              </div>
            )}

            {vd.kind === 'swatch' && vd.swatchColors && (
              <ColorMixerLab
                targetHex={vd.swatchColors[0]}
                disabled={Boolean(feedback)}
                onSubmitPair={handleColorMix}
              />
            )}

            {vd.kind === 'arrow_grid' && (
              <ArrowPathLab
                gridSize={vd.gridSize}
                start={vd.start}
                goal={vd.goal}
                obstacles={vd.obstacles}
                disabled={Boolean(feedback)}
                onComplete={handleArrowComplete}
              />
            )}

            {vd.kind === 'activity_card' && (
              <ActiveMovementTimer
                name={vd.activityName ?? 'Pausa activa'}
                durationSec={vd.durationSec}
                steps={vd.steps}
                disabled={Boolean(feedback)}
                onComplete={handleMovementDone}
              />
            )}
          </div>
        )}

        {/* Answer Controls for Multiple Choice / Visual Count */}
        {(currentExercise.type === 'multiple_choice' || currentExercise.type === 'visual_count') && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentExercise.options.map((opt, idx) => {
              const isSelected = feedback?.userAnswer === opt;
              const isCorrectOpt = opt === currentExercise.correctAnswer;
              let btnStyle =
                'bg-white border-[#ded0b4] text-ink hover:bg-parchment hover:border-ink/40 shadow-[0_3px_0_#e2d4b8]';
              if (feedback) {
                if (isCorrectOpt) {
                  btnStyle = 'bg-[#e6f5ef] border-emerald-andes text-[#084c36] shadow-[0_3px_0_#9ed6c1]';
                } else if (isSelected && !feedback.correct) {
                  btnStyle = 'bg-[#fcece8] border-terracotta text-[#7a2614] shadow-[0_3px_0_#ebb3a5]';
                } else {
                  btnStyle = 'bg-parchment/70 border-[#e9dec7] text-ink-muted opacity-70';
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={Boolean(feedback)}
                  onClick={() => handleChoice(opt)}
                  className={`story-btn text-left px-4 py-4 rounded-2xl border-2 font-bold text-base flex items-center gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-parchment-deep text-xs font-extrabold text-ink flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="flex-1 leading-snug">{opt}</span>
                  {feedback && isCorrectOpt && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-andes shrink-0" aria-hidden="true" />
                  )}
                  {feedback && isSelected && !feedback.correct && (
                    <XCircle className="w-5 h-5 text-terracotta shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Answer Controls for Ordering Exercises */}
        {currentExercise.type === 'ordering' && (
          <div className="mt-6 space-y-4">
            <div className="p-3.5 rounded-2xl bg-parchment border border-[#e5d9c0] min-h-[60px] flex flex-wrap items-center gap-2">
              {orderingSelection.length === 0 ? (
                <span className="text-sm text-ink-muted">Toca las tarjetas de abajo en el orden correcto...</span>
              ) : (
                orderingSelection.map((item, idx) => (
                  <button
                    key={`${item}-${idx}`}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => setOrderingSelection((prev) => prev.filter((_, i) => i !== idx))}
                    className="story-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border-2 border-emerald-andes text-sm font-bold text-ink cursor-pointer"
                  >
                    <span className="text-xs text-emerald-andes tabular-nums">{idx + 1}.</span>
                    <span>{item}</span>
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {currentExercise.options.map((opt) => {
                const used = orderingSelection.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={Boolean(feedback) || used}
                    onClick={() => setOrderingSelection((prev) => [...prev, opt])}
                    className={`story-btn px-4 py-3 rounded-xl border-2 text-sm font-bold cursor-pointer ${
                      used
                        ? 'opacity-35 bg-parchment-deep border-[#dfd2b7] cursor-not-allowed'
                        : 'bg-white border-[#ded0b4] hover:border-ink/40 text-ink shadow-[0_2px_0_#e2d4b8]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {!feedback && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={orderingSelection.length !== (currentExercise.orderedAnswer?.length ?? 0)}
                  onClick={handleOrderingSubmit}
                  className="story-btn px-6 py-3 rounded-2xl text-sm font-bold text-white bg-emerald-andes hover:bg-[#0a6347] disabled:opacity-45 shadow-[0_3px_0_#074c37] cursor-pointer disabled:cursor-not-allowed"
                >
                  Comprobar orden
                </button>
                {orderingSelection.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setOrderingSelection([])}
                    className="story-btn px-4 py-3 rounded-2xl text-sm font-semibold text-ink-muted hover:text-ink cursor-pointer"
                  >
                    Limpiar
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Warm Pedagogical Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className={`mt-6 p-5 rounded-2xl border-2 animate-bounce-in flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              feedback.correct
                ? 'bg-[#e6f5ef] border-emerald-andes/60'
                : 'bg-[#fdf2ee] border-terracotta/50'
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-extrabold text-lg text-ink">
                {feedback.correct ? (
                  <>
                    <CheckCircle2 className="w-6 h-6 text-emerald-andes" aria-hidden="true" />
                    <span>¡Excelente trabajo, Mateo!</span>
                  </>
                ) : (
                  <>
                    <HelpCircle className="w-6 h-6 text-terracotta" aria-hidden="true" />
                    <span>¡Buen intento! Aprendamos juntos</span>
                  </>
                )}
              </div>
              <p className="text-sm text-ink leading-relaxed">{currentExercise.explanation}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-ink-muted pt-1 tabular-nums">
                <span className="inline-flex items-center gap-1 text-[#9a6308]">
                  <Star className="w-3.5 h-3.5 text-gold-dorado fill-gold-dorado" aria-hidden="true" />
                  +{feedback.starsGained} estrellas
                </span>
                <span>+{feedback.coinsGained} monedas</span>
                {feedback.levelChanged && feedback.levelChanged.to > feedback.levelChanged.from && (
                  <span className="text-emerald-andes">
                    ¡Subiste a Nivel {feedback.levelChanged.to}!
                  </span>
                )}
                {feedback.levelChanged && feedback.levelChanged.to < feedback.levelChanged.from && (
                  <span className="text-blue-caribe">
                    Ajustamos a Nivel {feedback.levelChanged.to} para practicar cómodo
                  </span>
                )}
                {!feedback.correct && (
                  <span className="text-terracotta">Agregado a Repaso Inteligente</span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onNext}
              className="story-btn inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-white bg-emerald-andes hover:bg-[#0a6347] shadow-[0_3px_0_#074c37] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>
                {session.currentIndex + 1 >= session.exercises.length
                  ? 'Ver resumen'
                  : 'Siguiente reto'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </article>

      {/* Curriculum Reference Footer */}
      <p className="text-center text-xs text-ink-muted">
        {currentExercise.curriculumRef.co} · {currentExercise.curriculumRef.mx}
      </p>
    </div>
  );
}
