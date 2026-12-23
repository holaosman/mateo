import { Award, Coins, Map, RefreshCw, Star, Trophy } from 'lucide-react';
import { BADGES } from '../constants/rewards';
import { WORLD_MAP } from '../constants/worlds';
import type { SessionState } from '../types';
import { DynamicIcon } from './Icons';

interface SessionSummaryProps {
  session: SessionState;
  onPlayAgain: () => void;
  onGoToMap: () => void;
  onGoToReview: () => void;
}

export function SessionSummary({
  session,
  onPlayAgain,
  onGoToMap,
  onGoToReview,
}: SessionSummaryProps) {
  const total = session.exercises.length;
  const accuracy = total > 0 ? Math.round((session.correctCount / total) * 100) : 0;
  const world = session.worldId ? WORLD_MAP[session.worldId] : null;
  const unlockedDefs = BADGES.filter((b) => session.newlyUnlockedBadges.includes(b.id));

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <article className="story-card rounded-3xl p-6 sm:p-10 text-center animate-bounce-in">
        <div
          className="w-20 h-20 rounded-full mx-auto flex items-center justify-center shadow-md"
          style={{ backgroundColor: '#FEF3D6', color: '#D98A16' }}
        >
          <Trophy className="w-10 h-10" aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-3xl sm:text-4xl font-extrabold text-ink">
          {session.mode === 'diagnostic'
            ? '¡Diagnóstico completado!'
            : session.mode === 'review'
            ? '¡Gran sesión de repaso!'
            : '¡Aventura superada, Mateo!'}
        </h1>

        <p className="mt-2 text-base text-ink-muted max-w-md mx-auto">
          {session.mode === 'diagnostic'
            ? 'Ajustamos automáticamente el nivel inicial de los 10 mundos según tus respuestas.'
            : world
            ? `Completaste ${total} retos en ${world.placeName}.`
            : `Completaste ${total} retos de aprendizaje.`}
        </p>

        {/* Stat Strip */}
        <div className="mt-7 grid grid-cols-3 gap-3 sm:gap-4 tabular-nums">
          <div className="p-4 rounded-2xl bg-parchment border border-[#e5d9c0]">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-andes">{accuracy}%</div>
            <div className="text-xs font-semibold text-ink-muted mt-1">
              {session.correctCount}/{total} aciertos
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-parchment border border-[#e5d9c0]">
            <div className="text-2xl sm:text-3xl font-extrabold text-gold-dorado flex items-center justify-center gap-1">
              <Star className="w-5 h-5 fill-gold-dorado" aria-hidden="true" />
              <span>+{session.starsEarned}</span>
            </div>
            <div className="text-xs font-semibold text-ink-muted mt-1">Estrellas</div>
          </div>
          <div className="p-4 rounded-2xl bg-parchment border border-[#e5d9c0]">
            <div className="text-2xl sm:text-3xl font-extrabold text-[#b8710f] flex items-center justify-center gap-1">
              <Coins className="w-5 h-5" aria-hidden="true" />
              <span>+{session.coinsEarned}</span>
            </div>
            <div className="text-xs font-semibold text-ink-muted mt-1">Monedas</div>
          </div>
        </div>

        {/* Adaptive Level Shift Notice */}
        {session.levelBefore !== undefined &&
          session.levelAfter !== undefined &&
          session.levelAfter !== session.levelBefore && (
            <div className="mt-5 p-3.5 rounded-2xl bg-[#e6f5ef] border border-[#9ed6c1] text-sm font-bold text-[#084c36]">
              {session.levelAfter > session.levelBefore
                ? `¡Tu nivel adaptativo subió de ${session.levelBefore} a ${session.levelAfter}!`
                : `Ajustamos tu nivel de ${session.levelBefore} a ${session.levelAfter} para avanzar con confianza.`}
            </div>
          )}

        {/* Newly Unlocked Badges */}
        {unlockedDefs.length > 0 && (
          <div className="mt-6 text-left">
            <h2 className="text-sm font-extrabold text-ink flex items-center gap-1.5 mb-2.5">
              <Award className="w-4 h-4 text-gold-dorado" aria-hidden="true" />
              <span>¡Nuevas insignias desbloqueadas!</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {unlockedDefs.map((b) => (
                <div
                  key={b.id}
                  className="p-3 rounded-2xl bg-[#fdf6e2] border border-[#ebd79e] flex items-center gap-3"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: b.accent }}
                  >
                    <DynamicIcon name={b.iconName} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-ink truncate">{b.title}</div>
                    <div className="text-xs text-ink-muted">{b.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="story-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold text-white bg-emerald-andes hover:bg-[#0a6347] shadow-[0_4px_0_#074c37] cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>{session.mode === 'diagnostic' ? 'Ir al mapa adaptativo' : 'Jugar otra ronda'}</span>
          </button>

          {session.wrongCount > 0 && session.mode !== 'review' && (
            <button
              type="button"
              onClick={onGoToReview}
              className="story-btn inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-bold text-white bg-terracotta hover:bg-[#ad3e27] shadow-[0_3px_0_#8a2e1a] cursor-pointer"
            >
              <span>Repasar errores ({session.wrongCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onGoToMap}
            className="story-btn inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-bold text-ink bg-parchment hover:bg-parchment-deep border border-[#ded0b4] cursor-pointer"
          >
            <Map className="w-4 h-4" aria-hidden="true" />
            <span>Volver al mapa</span>
          </button>
        </div>
      </article>
    </div>
  );
}
